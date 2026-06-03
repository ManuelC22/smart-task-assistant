import { Inject, Injectable } from '@nestjs/common';
import {
  ITaskRepository,
  TASK_REPOSITORY,
  TaskFilters,
  PaginationOptions,
  PaginatedResult,
} from '../../domain/repositories/task.repository.interface';
import { Task } from '../../domain/entities/task.entity';

export interface ListTasksInput extends TaskFilters, PaginationOptions {
  userId: string;
}

@Injectable()
export class ListTasksUseCase {
  constructor(@Inject(TASK_REPOSITORY) private readonly taskRepo: ITaskRepository) {}

  async execute(input: ListTasksInput): Promise<PaginatedResult<Task>> {
    return this.taskRepo.findByUserId(
      input.userId,
      {
        status: input.status,
        category: input.category,
        priority: input.priority,
        dueBefore: input.dueBefore,
        dueAfter: input.dueAfter,
      },
      { page: input.page, limit: input.limit },
    );
  }
}
