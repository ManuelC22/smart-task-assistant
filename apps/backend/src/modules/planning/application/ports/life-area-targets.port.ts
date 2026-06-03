import { LifeAreaTargetPercent } from '../../domain/value-objects/life-area-deviation.vo';

export interface ILifeAreaTargetsPort {
  getTargetsByUserId(userId: string): Promise<LifeAreaTargetPercent | null>;
}

export const LIFE_AREA_TARGETS_PORT = Symbol('ILifeAreaTargetsPort');
