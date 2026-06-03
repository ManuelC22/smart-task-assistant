import { BadRequestException, Inject, Injectable } from '@nestjs/common';
import { v4 as uuidv4 } from 'uuid';
import { Task } from '../../domain/entities/task.entity';
import { TaskSchedulingPolicy } from '../../domain/value-objects/task-scheduling-policy.vo';
import { TaskCategory, TaskPriority, TaskStatus, FlexibilityLevel } from '../../domain/enums/task.enums';
import { ITaskRepository, TASK_REPOSITORY } from '../../domain/repositories/task.repository.interface';

export interface CreateTaskInput {
  userId: string;
  title: string;
  description?: string | null;
  category: TaskCategory;
  priority: TaskPriority;
  estimatedDurationMinutes: number;
  dueDate?: Date | null;
  flexibilityLevel?: FlexibilityLevel;
  isRecurring?: boolean;
  recurrenceRule?: object | null;
}

@Injectable()
export class CreateTaskUseCase {
  constructor(@Inject(TASK_REPOSITORY) private readonly taskRepo: ITaskRepository) {}

  async execute(input: CreateTaskInput): Promise<Task> {
    // Domain invariant validation via VO
    const policy = TaskSchedulingPolicy.create({
      flexibilityLevel: input.flexibilityLevel ?? FlexibilityLevel.FLEXIBLE,
      estimatedDurationMinutes: input.estimatedDurationMinutes,
      isRecurring: input.isRecurring ?? false,
      recurrenceRule: input.recurrenceRule ?? null,
    });

    if (input.title.trim().length === 0) {
      throw new BadRequestException('Task title cannot be empty');
    }

    const now = new Date();
    const task = Task.create({
      id: uuidv4(),
      userId: input.userId,
      title: input.title.trim(),
      description: input.description ?? null,
      category: input.category,
      priority: input.priority,
      status: TaskStatus.PENDING,
      estimatedDurationMinutes: policy.estimatedDurationMinutes,
      dueDate: input.dueDate ?? null,
      scheduledAt: null,
      flexibilityLevel: policy.flexibilityLevel,
      isRecurring: policy.isRecurring,
      recurrenceRule: policy.recurrenceRule,
      completedAt: null,
      postponeCount: 0,
      postponeReason: null,
      createdAt: now,
      updatedAt: now,
      deletedAt: null,
    });

    await this.taskRepo.save(task);
    return task;
  }
}
