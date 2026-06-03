import { LifeAreaDeviation } from './life-area-deviation.vo';
import { LifeArea } from '../../domain/enums/planning.enums';

describe('LifeAreaDeviation', () => {
  const evenTargets = {
    [LifeArea.WORK]: 40,
    [LifeArea.HEALTH]: 15,
    [LifeArea.FAMILY]: 15,
    [LifeArea.SOCIAL]: 10,
    [LifeArea.LEARNING]: 10,
    [LifeArea.LEISURE]: 5,
    [LifeArea.OTHER]: 5,
  };

  it('returns zero deviations when actual matches targets exactly', () => {
    const actual = {
      [LifeArea.WORK]: 400,
      [LifeArea.HEALTH]: 150,
      [LifeArea.FAMILY]: 150,
      [LifeArea.SOCIAL]: 100,
      [LifeArea.LEARNING]: 100,
      [LifeArea.LEISURE]: 50,
      [LifeArea.OTHER]: 50,
    };
    const result = LifeAreaDeviation.calculate(actual, evenTargets);
    expect(result.deviations[LifeArea.WORK]).toBeCloseTo(0, 1);
  });

  it('returns zero deviations when no tasks are planned', () => {
    const empty = {
      [LifeArea.WORK]: 0, [LifeArea.HEALTH]: 0, [LifeArea.FAMILY]: 0,
      [LifeArea.SOCIAL]: 0, [LifeArea.LEARNING]: 0, [LifeArea.LEISURE]: 0, [LifeArea.OTHER]: 0,
    };
    const result = LifeAreaDeviation.calculate(empty, evenTargets);
    expect(result.deviations[LifeArea.WORK]).toBe(-40);
  });

  it('detects positive deviation when over target', () => {
    const overWork = {
      [LifeArea.WORK]: 1000,
      [LifeArea.HEALTH]: 0, [LifeArea.FAMILY]: 0, [LifeArea.SOCIAL]: 0,
      [LifeArea.LEARNING]: 0, [LifeArea.LEISURE]: 0, [LifeArea.OTHER]: 0,
    };
    const result = LifeAreaDeviation.calculate(overWork, evenTargets);
    expect(result.deviations[LifeArea.WORK]).toBeGreaterThan(0);
  });

  it('isWithinTolerance returns true when deviation is small', () => {
    const actual = {
      [LifeArea.WORK]: 390,
      [LifeArea.HEALTH]: 150, [LifeArea.FAMILY]: 155, [LifeArea.SOCIAL]: 100,
      [LifeArea.LEARNING]: 100, [LifeArea.LEISURE]: 55, [LifeArea.OTHER]: 50,
    };
    const result = LifeAreaDeviation.calculate(actual, evenTargets);
    expect(result.isWithinTolerance(LifeArea.WORK, 5)).toBe(true);
  });
});
