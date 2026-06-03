import { BadRequestException, ForbiddenException, NotFoundException } from '@nestjs/common';
import { CompleteTaskUseCase } from './complete-task.use-case';
import { Task } from '../../domain/entities/task.entity';
import { TaskCategory, TaskPriority, TaskStatus, FlexibilityLevel } from '../../domain/enums/task.enums';
import { ITaskRepository } from '../../domain/repositories/task.repository.interface';

const makeTask = (overrides: Partial<Parameters<typeof Task.create>[0]> = {}): Task =>
  Task.create({
    id: 'task-id',
    userId: 'user-id',
    title: 'Test task',
    description: null,
    category: TaskCategory.WORK,
    priority: TaskPriority.MEDIUM,
    status: TaskStatus.PENDING,
    estimatedDurationMinutes: 60,
    dueDate: null,
    scheduledAt: null,
    flexibilityLevel: FlexibilityLevel.FLEXIBLE,
    isRecurring: false,
    recurrenceRule: null,
    completedAt: null,
    postponeCount: 0,
    postponeReason: null,
    createdAt: new Date(),
    updatedAt: new Date(),
    deletedAt: null,
    ...overrides,
  });

describe('CompleteTaskUseCase', () => {
  let useCase: CompleteTaskUseCase;
  let taskRepo: jest.Mocked<ITaskRepository>;

  beforeEach(() => {
    taskRepo = {
      findById: jest.fn(),
      findByUserId: jest.fn(),
      save: jest.fn(),
      update: jest.fn(),
      softDelete: jest.fn(),
    };
    useCase = new CompleteTaskUseCase(taskRepo);
  });

  it('should complete a pending task', async () => {
    const task = makeTask();
    taskRepo.findById.mockResolvedValue(task);

    const result = await useCase.execute('task-id', 'user-id');

    expect(result.status).toBe(TaskStatus.COMPLETED);
    expect(result.completedAt).toBeDefined();
    expect(taskRepo.update).toHaveBeenCalledTimes(1);
  });

  it('should throw NotFoundException when task not found', async () => {
    taskRepo.findById.mockResolvedValue(null);
    await expect(useCase.execute('no-task', 'user-id')).rejects.toThrow(NotFoundException);
  });

  it('should throw ForbiddenException when not the owner', async () => {
    const task = makeTask({ userId: 'other-user' });
    taskRepo.findById.mockResolvedValue(task);
    await expect(useCase.execute('task-id', 'user-id')).rejects.toThrow(ForbiddenException);
  });

  it('should throw BadRequestException when already completed', async () => {
    const task = makeTask({ status: TaskStatus.COMPLETED });
    taskRepo.findById.mockResolvedValue(task);
    await expect(useCase.execute('task-id', 'user-id')).rejects.toThrow(BadRequestException);
  });
});
