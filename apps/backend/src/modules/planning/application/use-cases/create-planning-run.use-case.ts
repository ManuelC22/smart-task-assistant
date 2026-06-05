import { Inject, Injectable, Logger } from '@nestjs/common';
import { v4 as uuidv4 } from 'uuid';
import { MetricsService } from '../../../../shared/observability/metrics.service';
import { PlanningRun, ScheduledTaskSlot } from '../../domain/entities/planning-run.entity';
import { PlanningRunStatus, PLANNING_RULE_VERSION, LifeArea } from '../../domain/enums/planning.enums';
import { PriorityScore } from '../../domain/value-objects/priority-score.vo';
import { TimeSlot } from '../../domain/value-objects/time-slot.vo';
import { LifeAreaDeviation, LifeAreaMinutes, LifeAreaTargetPercent } from '../../domain/value-objects/life-area-deviation.vo';
import { IPlanningRunRepository, PLANNING_RUN_REPOSITORY } from '../../domain/repositories/planning-run.repository.interface';
import { IBusyBlockPort, BUSY_BLOCK_PORT } from '../ports/busy-block.port';
import { ILifeAreaTargetsPort, LIFE_AREA_TARGETS_PORT } from '../ports/life-area-targets.port';
import { ITaskRepository, TASK_REPOSITORY } from '../../../tasks/domain/repositories/task.repository.interface';
import { Task } from '../../../tasks/domain/entities/task.entity';
import { TaskStatus, FlexibilityLevel } from '../../../tasks/domain/enums/task.enums';

export interface CreatePlanningRunCommand {
  userId: string;
  horizonDays: number;
}

export interface CreatePlanningRunResult {
  planningRunId: string;
  scheduledCount: number;
  conflictCount: number;
  lifeAreaDeviations: Record<string, number>;
}

@Injectable()
export class CreatePlanningRunUseCase {
  private readonly logger = new Logger(CreatePlanningRunUseCase.name);

  constructor(
    @Inject(PLANNING_RUN_REPOSITORY)
    private readonly planningRunRepository: IPlanningRunRepository,
    @Inject(TASK_REPOSITORY)
    private readonly taskRepository: ITaskRepository,
    @Inject(LIFE_AREA_TARGETS_PORT)
    private readonly lifeAreaTargetsPort: ILifeAreaTargetsPort,
    @Inject(BUSY_BLOCK_PORT)
    private readonly busyBlockPort: IBusyBlockPort,
    private readonly metrics: MetricsService,
  ) {}

  async execute(command: CreatePlanningRunCommand): Promise<CreatePlanningRunResult> {
    const now = new Date();
    const horizonEnd = new Date(now.getTime() + command.horizonDays * 24 * 60 * 60 * 1000);

    const pendingRun = PlanningRun.create({
      id: uuidv4(),
      userId: command.userId,
      ruleVersion: PLANNING_RULE_VERSION,
      status: PlanningRunStatus.PENDING,
      scheduledSlots: [],
      lifeAreaDeviations: {},
      conflictCount: 0,
      failureReason: null,
      completedAt: null,
      createdAt: now,
    });
    await this.planningRunRepository.save(pendingRun);

    try {
      const { data: tasks } = await this.taskRepository.findByUserId(
        command.userId,
        { status: TaskStatus.PENDING },
        { page: 1, limit: 200 },
      );

      const busyBlocks = await this.busyBlockPort.getBusyBlocks(command.userId, now, horizonEnd);
      const storedTargets = await this.lifeAreaTargetsPort.getTargetsByUserId(command.userId);
      const lifeAreaTargets = this.buildDefaultTargets(storedTargets);

      const scoredTasks = this.scoreTasks(tasks, now);
      const { slots, conflictCount } = this.scheduleSlots(scoredTasks, busyBlocks, now, horizonEnd);
      const lifeAreaDeviations = this.calculateDeviations(slots, lifeAreaTargets);

      const completedRun = PlanningRun.create({
        id: pendingRun.id,
        userId: command.userId,
        ruleVersion: PLANNING_RULE_VERSION,
        status: PlanningRunStatus.COMPLETED,
        scheduledSlots: slots,
        lifeAreaDeviations: lifeAreaDeviations.deviations,
        conflictCount,
        failureReason: null,
        completedAt: new Date(),
        createdAt: pendingRun.createdAt,
      });
      await this.planningRunRepository.save(completedRun);

      this.metrics.increment('planning_runs_total');
      this.metrics.increment('planning_runs_success_total');
      return {
        planningRunId: completedRun.id,
        scheduledCount: slots.length,
        conflictCount,
        lifeAreaDeviations: lifeAreaDeviations.deviations,
      };
    } catch (error) {
      this.logger.error({ userId: command.userId, err: error }, 'Planning run failed');
      const failedRun = PlanningRun.create({
        id: pendingRun.id,
        userId: command.userId,
        ruleVersion: PLANNING_RULE_VERSION,
        status: PlanningRunStatus.FAILED,
        scheduledSlots: [],
        lifeAreaDeviations: {},
        conflictCount: 0,
        failureReason: error instanceof Error ? error.message : 'Unknown error',
        completedAt: new Date(),
        createdAt: pendingRun.createdAt,
      });
      await this.planningRunRepository.save(failedRun);
      this.metrics.increment('planning_runs_total');
      this.metrics.increment('planning_runs_failed_total');
      throw error;
    }
  }

  private scoreTasks(tasks: Task[], now: Date): { task: Task; score: number }[] {
    return tasks
      .map((task) => ({
        task,
        score: PriorityScore.calculate({
          priority: task.priority,
          flexibilityLevel: task.flexibilityLevel,
          dueDate: task.dueDate,
          postponeCount: task.postponeCount,
          now,
        }).value,
      }))
      .sort((a, b) => b.score - a.score);
  }

  private scheduleSlots(
    scoredTasks: { task: Task; score: number }[],
    busyBlocks: TimeSlot[],
    now: Date,
    horizonEnd: Date,
  ): { slots: ScheduledTaskSlot[]; conflictCount: number } {
    const slots: ScheduledTaskSlot[] = [];
    let conflictCount = 0;
    let cursor = new Date(now.getTime() + 5 * 60 * 1000);

    for (const { task, score } of scoredTasks) {
      if (task.scheduledAt !== null && task.flexibilityLevel === FlexibilityLevel.FIXED) {
        const proposedSlot = TimeSlot.create(
          task.scheduledAt,
          new Date(task.scheduledAt.getTime() + task.estimatedDurationMinutes * 60 * 1000),
        );
        const hasConflict =
          busyBlocks.some((b) => b.overlapsWith(proposedSlot)) ||
          slots.some((s) => TimeSlot.create(s.startsAt, s.endsAt).overlapsWith(proposedSlot));

        slots.push({
          taskId: task.id,
          startsAt: proposedSlot.startsAt,
          endsAt: proposedSlot.endsAt,
          priorityScore: score,
          conflictDetected: hasConflict,
        });
        if (hasConflict) conflictCount++;
        continue;
      }

      const slotStart = this.findNextFreeSlot(
        cursor,
        task.estimatedDurationMinutes,
        busyBlocks,
        slots,
        horizonEnd,
      );
      if (slotStart === null) continue;

      const slotEnd = new Date(slotStart.getTime() + task.estimatedDurationMinutes * 60 * 1000);
      slots.push({
        taskId: task.id,
        startsAt: slotStart,
        endsAt: slotEnd,
        priorityScore: score,
        conflictDetected: false,
      });
      cursor = slotEnd;
    }

    return { slots, conflictCount };
  }

  private findNextFreeSlot(
    from: Date,
    durationMinutes: number,
    busyBlocks: TimeSlot[],
    scheduled: ScheduledTaskSlot[],
    horizonEnd: Date,
  ): Date | null {
    let candidate = new Date(from);
    const durationMs = durationMinutes * 60 * 1000;

    for (let attempts = 0; attempts < 200; attempts++) {
      const candidateEnd = new Date(candidate.getTime() + durationMs);
      if (candidateEnd > horizonEnd) return null;

      const proposed = TimeSlot.create(candidate, candidateEnd);

      const busyConflict = busyBlocks.find((b) => b.overlapsWith(proposed));
      if (busyConflict) {
        candidate = new Date(busyConflict.endsAt.getTime() + 5 * 60 * 1000);
        continue;
      }

      const scheduledConflict = scheduled.find((s) =>
        TimeSlot.create(s.startsAt, s.endsAt).overlapsWith(proposed),
      );
      if (scheduledConflict) {
        candidate = new Date(scheduledConflict.endsAt.getTime() + 5 * 60 * 1000);
        continue;
      }

      return candidate;
    }
    return null;
  }

  private calculateDeviations(
    _slots: ScheduledTaskSlot[],
    targets: LifeAreaTargetPercent,
  ): LifeAreaDeviation {
    const minutesByArea: LifeAreaMinutes = {
      [LifeArea.WORK]: 0,
      [LifeArea.HEALTH]: 0,
      [LifeArea.FAMILY]: 0,
      [LifeArea.SOCIAL]: 0,
      [LifeArea.LEARNING]: 0,
      [LifeArea.LEISURE]: 0,
      [LifeArea.OTHER]: 0,
    };
    return LifeAreaDeviation.calculate(minutesByArea, targets);
  }

  private buildDefaultTargets(stored: LifeAreaTargetPercent | null): LifeAreaTargetPercent {
    const defaults: LifeAreaTargetPercent = {
      [LifeArea.WORK]: 40,
      [LifeArea.HEALTH]: 15,
      [LifeArea.FAMILY]: 15,
      [LifeArea.SOCIAL]: 10,
      [LifeArea.LEARNING]: 10,
      [LifeArea.LEISURE]: 5,
      [LifeArea.OTHER]: 5,
    };
    if (!stored) return defaults;
    return stored;
  }
}
