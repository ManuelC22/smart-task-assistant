import { BadRequestException, ForbiddenException, Inject, Injectable, NotFoundException } from '@nestjs/common';
import { Task } from '../../domain/entities/task.entity';
import { TaskStatus } from '../../domain/enums/task.enums';
import { ITaskRepository, TASK_REPOSITORY } from '../../domain/repositories/task.repository.interface';

export interface PostponeTaskInput {
  taskId: string;
  userId: string;
  reason?: string;
  newDueDate?: Date;
}

@Injectable()
export class PostponeTaskUseCase {
  constructor(@Inject(TASK_REPOSITORY) private readonly taskRepo: ITaskRepository) {}

  async execute(input: PostponeTaskInput): Promise<Task> {
    const task = await this.taskRepo.findById(input.taskId);
    if (!task) {
      throw new NotFoundException('Task not found');
    }
    if (!task.isOwnedBy(input.userId)) {
      throw new ForbiddenException('Access denied');
    }
    if (!task.canBePostponed()) {
      throw new BadRequestException(`Task cannot be postponed in status: ${task.status}`);
    }

    const postponed = Task.create({
      ...task,
      status: TaskStatus.POSTPONED,
      scheduledAt: null,
      dueDate: input.newDueDate ?? task.dueDate,
      postponeCount: task.postponeCount + 1,
      postponeReason: input.reason ?? null,
      updatedAt: new Date(),
    });

    await this.taskRepo.update(postponed);
    return postponed;
  }
}
