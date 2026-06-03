import { BadRequestException, ForbiddenException, Inject, Injectable, NotFoundException } from '@nestjs/common';
import { Task } from '../../domain/entities/task.entity';
import { TaskCategory, TaskPriority, FlexibilityLevel } from '../../domain/enums/task.enums';
import { ITaskRepository, TASK_REPOSITORY } from '../../domain/repositories/task.repository.interface';

export interface UpdateTaskInput {
  taskId: string;
  userId: string;
  title?: string;
  description?: string | null;
  category?: TaskCategory;
  priority?: TaskPriority;
  estimatedDurationMinutes?: number;
  dueDate?: Date | null;
  flexibilityLevel?: FlexibilityLevel;
}

@Injectable()
export class UpdateTaskUseCase {
  constructor(@Inject(TASK_REPOSITORY) private readonly taskRepo: ITaskRepository) {}

  async execute(input: UpdateTaskInput): Promise<Task> {
    const existing = await this.taskRepo.findById(input.taskId);
    if (!existing) {
      throw new NotFoundException('Task not found');
    }
    if (!existing.isOwnedBy(input.userId)) {
      throw new ForbiddenException('Access denied');
    }
    if (input.estimatedDurationMinutes !== undefined && input.estimatedDurationMinutes <= 0) {
      throw new BadRequestException('Task duration must be positive');
    }

    const updated = Task.create({
      ...existing,
      title: input.title !== undefined ? input.title.trim() : existing.title,
      description: input.description !== undefined ? input.description : existing.description,
      category: input.category ?? existing.category,
      priority: input.priority ?? existing.priority,
      estimatedDurationMinutes: input.estimatedDurationMinutes ?? existing.estimatedDurationMinutes,
      dueDate: input.dueDate !== undefined ? input.dueDate : existing.dueDate,
      flexibilityLevel: input.flexibilityLevel ?? existing.flexibilityLevel,
      updatedAt: new Date(),
    });

    await this.taskRepo.update(updated);
    return updated;
  }
}
