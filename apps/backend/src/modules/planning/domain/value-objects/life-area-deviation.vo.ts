import { LifeArea } from '../enums/planning.enums';

export type LifeAreaMinutes = Record<LifeArea, number>;
export type LifeAreaTargetPercent = Record<LifeArea, number>;
export type LifeAreaDeviationMap = Record<LifeArea, number>;

export class LifeAreaDeviation {
  readonly deviations: LifeAreaDeviationMap;
  readonly totalPlannedMinutes: number;

  private constructor(deviations: LifeAreaDeviationMap, totalPlannedMinutes: number) {
    this.deviations = deviations;
    this.totalPlannedMinutes = totalPlannedMinutes;
  }

  static calculate(
    plannedMinutes: LifeAreaMinutes,
    targets: LifeAreaTargetPercent,
  ): LifeAreaDeviation {
    const total = Object.values(plannedMinutes).reduce((a, b) => a + b, 0);

    const deviations = {} as LifeAreaDeviationMap;

    for (const area of Object.values(LifeArea)) {
      const actualPercent = total > 0 ? (plannedMinutes[area] / total) * 100 : 0;
      deviations[area] = Math.round((actualPercent - targets[area]) * 100) / 100;
    }

    return new LifeAreaDeviation(deviations, total);
  }

  isWithinTolerance(area: LifeArea, tolerancePercent: number): boolean {
    return Math.abs(this.deviations[area]) <= tolerancePercent;
  }

  maxAbsoluteDeviation(): number {
    return Math.max(...Object.values(this.deviations).map(Math.abs));
  }
}
