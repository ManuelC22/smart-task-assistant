import { TimeSlot } from './time-slot.vo';

describe('TimeSlot', () => {
  const t = (iso: string): Date => new Date(iso);

  it('creates a valid slot', () => {
    const slot = TimeSlot.create(t('2026-01-01T09:00:00Z'), t('2026-01-01T10:00:00Z'));
    expect(slot.durationMinutes()).toBe(60);
  });

  it('throws when endsAt <= startsAt', () => {
    expect(() => TimeSlot.create(t('2026-01-01T10:00:00Z'), t('2026-01-01T09:00:00Z'))).toThrow();
    expect(() => TimeSlot.create(t('2026-01-01T10:00:00Z'), t('2026-01-01T10:00:00Z'))).toThrow();
  });

  it('detects overlap correctly', () => {
    const a = TimeSlot.create(t('2026-01-01T09:00:00Z'), t('2026-01-01T11:00:00Z'));
    const b = TimeSlot.create(t('2026-01-01T10:00:00Z'), t('2026-01-01T12:00:00Z'));
    const c = TimeSlot.create(t('2026-01-01T11:00:00Z'), t('2026-01-01T13:00:00Z'));
    expect(a.overlapsWith(b)).toBe(true);
    expect(a.overlapsWith(c)).toBe(false);
  });

  it('detects containment', () => {
    const outer = TimeSlot.create(t('2026-01-01T08:00:00Z'), t('2026-01-01T18:00:00Z'));
    const inner = TimeSlot.create(t('2026-01-01T09:00:00Z'), t('2026-01-01T10:00:00Z'));
    expect(outer.contains(inner)).toBe(true);
    expect(inner.contains(outer)).toBe(false);
  });
});
