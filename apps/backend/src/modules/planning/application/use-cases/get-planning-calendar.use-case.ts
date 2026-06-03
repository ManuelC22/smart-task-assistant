import { Inject, Injectable } from '@nestjs/common';
import { IPlanningRunRepository, PLANNING_RUN_REPOSITORY } from '../../domain/repositories/planning-run.repository.interface';
import { ScheduledTaskSlot } from '../../domain/entities/planning-run.entity';

export interface GetPlanningCalendarQuery {
  userId: string;
}

export interface PlanningCalendarResult {
  planningRunId: string | null;
  ruleVersion: string | null;
  slots: ScheduledTaskSlot[];
  lifeAreaDeviations: Record<string, number>;
  conflictCount: number;
}

@Injectable()
export class GetPlanningCalendarUseCase {
  constructor(
    @Inject(PLANNING_RUN_REPOSITORY)
    private readonly planningRunRepository: IPlanningRunRepository,
  ) {}

  async execute(query: GetPlanningCalendarQuery): Promise<PlanningCalendarResult> {
    const latestRun = await this.planningRunRepository.findLatestByUserId(query.userId);
    if (!latestRun?.isCompleted()) {
      return {
        planningRunId: latestRun?.id ?? null,
        ruleVersion: null,
        slots: [],
        lifeAreaDeviations: {},
        conflictCount: 0,
      };
    }
    return {
      planningRunId: latestRun.id,
      ruleVersion: latestRun.ruleVersion,
      slots: latestRun.scheduledSlots,
      lifeAreaDeviations: latestRun.lifeAreaDeviations,
      conflictCount: latestRun.conflictCount,
    };
  }
}
