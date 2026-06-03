import { BadRequestException, ForbiddenException, Inject, Injectable, NotFoundException } from '@nestjs/common';
import { Task } from '../../domain/entities/task.entity';
import { TaskStatus } from '../../domain/enums/task.enums';
import { ITaskRepository, TASK_REPOSITORY } from '../../domain/repositories/task.repository.interface';

@Injectable()
export class CompleteTaskUseCase {
  constructor(@Inject(TASK_REPOSITORY) private readonly taskRepo: ITaskRepository) {}

  async execute(taskId: string, userId: string): Promise<Task> {
    const task = await this.taskRepo.findById(taskId);
    if (!task) {
      throw new NotFoundException('Task not found');
    }
    if (!task.isOwnedBy(userId)) {
      throw new ForbiddenException('Access denied');
    }
    if (!task.canBeCompleted()) {
      throw new BadRequestException(`Task cannot be completed in status: ${task.status}`);
    }

    const completed = Task.create({
      ...task,
      status: TaskStatus.COMPLETED,
      completedAt: new Date(),
      updatedAt: new Date(),
    });

    await this.taskRepo.update(completed);
    return completed;
  }
}
