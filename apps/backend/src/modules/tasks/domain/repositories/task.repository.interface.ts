import { Task } from '../entities/task.entity';
import { TaskCategory, TaskPriority, TaskStatus } from '../enums/task.enums';

export interface TaskFilters {
  status?: TaskStatus;
  category?: TaskCategory;
  priority?: TaskPriority;
  dueBefore?: Date;
  dueAfter?: Date;
}

export interface PaginationOptions {
  page: number;
  limit: number;
}

export interface PaginatedResult<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
}

export interface ITaskRepository {
  findById(id: string): Promise<Task | null>;
  findByUserId(userId: string, filters: TaskFilters, pagination: PaginationOptions): Promise<PaginatedResult<Task>>;
  save(task: Task): Promise<void>;
  update(task: Task): Promise<void>;
  softDelete(id: string): Promise<void>;
}

export const TASK_REPOSITORY = Symbol('ITaskRepository');
