import { PriorityScore } from './priority-score.vo';
import { TaskPriority, FlexibilityLevel } from '../../../tasks/domain/enums/task.enums';

describe('PriorityScore', () => {
  const baseInput = {
    priority: TaskPriority.MEDIUM,
    flexibilityLevel: FlexibilityLevel.FLEXIBLE,
    dueDate: null,
    postponeCount: 0,
    now: new Date('2026-01-01T10:00:00Z'),
  };

  it('CRITICAL priority yields higher score than HIGH', () => {
    const critical = PriorityScore.calculate({ ...baseInput, priority: TaskPriority.CRITICAL });
    const high = PriorityScore.calculate({ ...baseInput, priority: TaskPriority.HIGH });
    expect(critical.isHigherThan(high)).toBe(true);
  });

  it('HIGH > MEDIUM > LOW base scores', () => {
    const high = PriorityScore.calculate({ ...baseInput, priority: TaskPriority.HIGH });
    const medium = PriorityScore.calculate({ ...baseInput, priority: TaskPriority.MEDIUM });
    const low = PriorityScore.calculate({ ...baseInput, priority: TaskPriority.LOW });
    expect(high.isHigherThan(medium)).toBe(true);
    expect(medium.isHigherThan(low)).toBe(true);
  });

  it('applies due date boost when due within 24h', () => {
    const soon = new Date('2026-01-01T10:00:00Z');
    const dueIn12h = new Date('2026-01-01T22:00:00Z');
    const withDue = PriorityScore.calculate({ ...baseInput, now: soon, dueDate: dueIn12h });
    const withoutDue = PriorityScore.calculate({ ...baseInput, now: soon, dueDate: null });
    expect(withDue.value).toBeGreaterThan(withoutDue.value);
  });

  it('adds overdue boost when past due date', () => {
    const now = new Date('2026-01-10T10:00:00Z');
    const overdueDate = new Date('2026-01-09T10:00:00Z');
    const overdue = PriorityScore.calculate({ ...baseInput, now, dueDate: overdueDate });
    const noDue = PriorityScore.calculate({ ...baseInput, now, dueDate: null });
    expect(overdue.value).toBeGreaterThan(noDue.value);
  });

  it('adds postpone boost capped at MAX_POSTPONE_BOOST', () => {
    const noPostpone = PriorityScore.calculate({ ...baseInput, postponeCount: 0 });
    const manyPostpone = PriorityScore.calculate({ ...baseInput, postponeCount: 100 });
    expect(manyPostpone.value).toBeGreaterThan(noPostpone.value);
    expect(manyPostpone.value - noPostpone.value).toBeLessThanOrEqual(20);
  });

  it('FIXED flexibility has no penalty, VERY_FLEXIBLE has penalty', () => {
    const fixed = PriorityScore.calculate({ ...baseInput, flexibilityLevel: FlexibilityLevel.FIXED });
    const veryFlex = PriorityScore.calculate({ ...baseInput, flexibilityLevel: FlexibilityLevel.VERY_FLEXIBLE });
    expect(fixed.value).toBeGreaterThan(veryFlex.value);
  });

  it('score is clamped between 0 and 200', () => {
    const score = PriorityScore.calculate({
      ...baseInput,
      priority: TaskPriority.CRITICAL,
      postponeCount: 100,
      dueDate: new Date('2026-01-01T10:30:00Z'),
    });
    expect(score.value).toBeGreaterThanOrEqual(0);
    expect(score.value).toBeLessThanOrEqual(200);
  });
});
