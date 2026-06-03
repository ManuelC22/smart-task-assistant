import { Task } from '../../domain/entities/task.entity';
import { TaskOrmEntity } from '../persistence/task.orm-entity';

export class TaskMapper {
  static toDomain(orm: TaskOrmEntity): Task {
    return Task.create({
      id: orm.id,
      userId: orm.userId,
      title: orm.title,
      description: orm.description,
      category: orm.category,
      priority: orm.priority,
      status: orm.status,
      estimatedDurationMinutes: orm.estimatedDurationMinutes,
      dueDate: orm.dueDate,
      scheduledAt: orm.scheduledAt,
      flexibilityLevel: orm.flexibilityLevel,
      isRecurring: orm.isRecurring,
      recurrenceRule: orm.recurrenceRule,
      completedAt: orm.completedAt,
      postponeCount: orm.postponeCount,
      postponeReason: orm.postponeReason,
      createdAt: orm.createdAt,
      updatedAt: orm.updatedAt,
      deletedAt: orm.deletedAt,
    });
  }
}
