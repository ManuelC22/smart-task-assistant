import { ForbiddenException, Inject, Injectable, NotFoundException } from '@nestjs/common';
import { Task } from '../../domain/entities/task.entity';
import { ITaskRepository, TASK_REPOSITORY } from '../../domain/repositories/task.repository.interface';

@Injectable()
export class GetTaskUseCase {
  constructor(@Inject(TASK_REPOSITORY) private readonly taskRepo: ITaskRepository) {}

  async execute(taskId: string, userId: string): Promise<Task> {
    const task = await this.taskRepo.findById(taskId);
    if (!task) {
      throw new NotFoundException('Task not found');
    }
    if (!task.isOwnedBy(userId)) {
      throw new ForbiddenException('Access denied');
    }
    return task;
  }
}
