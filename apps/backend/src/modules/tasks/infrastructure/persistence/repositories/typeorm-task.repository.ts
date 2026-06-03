import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, FindManyOptions, LessThanOrEqual, MoreThanOrEqual } from 'typeorm';
import {
  ITaskRepository,
  TaskFilters,
  PaginationOptions,
  PaginatedResult,
} from '../../../domain/repositories/task.repository.interface';
import { Task } from '../../../domain/entities/task.entity';
import { TaskOrmEntity } from '../task.orm-entity';
import { TaskMapper } from '../../mappers/task.mapper';

@Injectable()
export class TypeOrmTaskRepository implements ITaskRepository {
  constructor(
    @InjectRepository(TaskOrmEntity)
    private readonly repo: Repository<TaskOrmEntity>,
  ) {}

  async findById(id: string): Promise<Task | null> {
    const orm = await this.repo.findOne({ where: { id } });
    return orm ? TaskMapper.toDomain(orm) : null;
  }

  async findByUserId(
    userId: string,
    filters: TaskFilters,
    pagination: PaginationOptions,
  ): Promise<PaginatedResult<Task>> {
    const where: FindManyOptions<TaskOrmEntity>['where'] = { userId };

    if (filters.status) Object.assign(where, { status: filters.status });
    if (filters.category) Object.assign(where, { category: filters.category });
    if (filters.priority) Object.assign(where, { priority: filters.priority });
    if (filters.dueBefore) Object.assign(where, { dueDate: LessThanOrEqual(filters.dueBefore) });
    if (filters.dueAfter) Object.assign(where, { dueDate: MoreThanOrEqual(filters.dueAfter) });

    const skip = (pagination.page - 1) * pagination.limit;
    const [orms, total] = await this.repo.findAndCount({
      where,
      skip,
      take: pagination.limit,
      order: { createdAt: 'DESC' },
    });

    return {
      data: orms.map((orm) => TaskMapper.toDomain(orm)),
      total,
      page: pagination.page,
      limit: pagination.limit,
    };
  }

  async save(task: Task): Promise<void> {
    await this.repo.insert({
      id: task.id,
      userId: task.userId,
      title: task.title,
      description: task.description,
      category: task.category,
      priority: task.priority,
      status: task.status,
      estimatedDurationMinutes: task.estimatedDurationMinutes,
      dueDate: task.dueDate,
      scheduledAt: task.scheduledAt,
      flexibilityLevel: task.flexibilityLevel,
      isRecurring: task.isRecurring,
      recurrenceRule: task.recurrenceRule,
      completedAt: task.completedAt,
      postponeCount: task.postponeCount,
      postponeReason: task.postponeReason,
      createdAt: task.createdAt,
      updatedAt: task.updatedAt,
      deletedAt: task.deletedAt,
    });
  }

  async update(task: Task): Promise<void> {
    await this.repo.update({ id: task.id }, {
      title: task.title,
      description: task.description,
      category: task.category,
      priority: task.priority,
      status: task.status,
      estimatedDurationMinutes: task.estimatedDurationMinutes,
      dueDate: task.dueDate,
      scheduledAt: task.scheduledAt,
      flexibilityLevel: task.flexibilityLevel,
      isRecurring: task.isRecurring,
      recurrenceRule: task.recurrenceRule,
      completedAt: task.completedAt,
      postponeCount: task.postponeCount,
      postponeReason: task.postponeReason,
      updatedAt: task.updatedAt,
      deletedAt: task.deletedAt,
    });
  }

  async softDelete(id: string): Promise<void> {
    await this.repo.softDelete({ id });
  }
}
