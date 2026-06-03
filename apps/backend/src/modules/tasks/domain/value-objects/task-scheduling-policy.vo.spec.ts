import { BadRequestException } from '@nestjs/common';
import { TaskSchedulingPolicy } from './task-scheduling-policy.vo';
import { FlexibilityLevel } from '../enums/task.enums';

describe('TaskSchedulingPolicy', () => {
  it('should create a valid policy', () => {
    const policy = TaskSchedulingPolicy.create({
      flexibilityLevel: FlexibilityLevel.FLEXIBLE,
      estimatedDurationMinutes: 30,
      isRecurring: false,
      recurrenceRule: null,
    });
    expect(policy.estimatedDurationMinutes).toBe(30);
  });

  it('should throw when duration is zero', () => {
    expect(() =>
      TaskSchedulingPolicy.create({
        flexibilityLevel: FlexibilityLevel.FLEXIBLE,
        estimatedDurationMinutes: 0,
        isRecurring: false,
        recurrenceRule: null,
      }),
    ).toThrow(BadRequestException);
  });

  it('should throw when duration is negative', () => {
    expect(() =>
      TaskSchedulingPolicy.create({
        flexibilityLevel: FlexibilityLevel.FLEXIBLE,
        estimatedDurationMinutes: -10,
        isRecurring: false,
        recurrenceRule: null,
      }),
    ).toThrow(BadRequestException);
  });

  it('should throw when recurring without recurrence rule', () => {
    expect(() =>
      TaskSchedulingPolicy.create({
        flexibilityLevel: FlexibilityLevel.FLEXIBLE,
        estimatedDurationMinutes: 30,
        isRecurring: true,
        recurrenceRule: null,
      }),
    ).toThrow(BadRequestException);
  });

  it('should create recurring policy with rule', () => {
    const policy = TaskSchedulingPolicy.create({
      flexibilityLevel: FlexibilityLevel.FIXED,
      estimatedDurationMinutes: 60,
      isRecurring: true,
      recurrenceRule: { freq: 'DAILY' },
    });
    expect(policy.isRecurring).toBe(true);
    expect(policy.recurrenceRule).toEqual({ freq: 'DAILY' });
  });
});
