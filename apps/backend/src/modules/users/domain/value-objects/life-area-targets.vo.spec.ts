import { BadRequestException } from '@nestjs/common';
import { LifeAreaTargets } from './life-area-targets.vo';

const valid = { work: 30, health: 20, family: 15, social: 10, learning: 10, leisure: 10, other: 5 };

describe('LifeAreaTargets', () => {
  it('should create when sum equals 100', () => {
    const vo = LifeAreaTargets.create(valid);
    expect(vo.work).toBe(30);
    expect(vo.health).toBe(20);
  });

  it('should throw when sum is not 100', () => {
    expect(() => LifeAreaTargets.create({ ...valid, other: 10 })).toThrow(BadRequestException);
  });

  it('should throw when any value is negative', () => {
    expect(() => LifeAreaTargets.create({ ...valid, work: -5, other: 40 })).toThrow(BadRequestException);
  });

  it('should throw when any value exceeds 100', () => {
    expect(() =>
      LifeAreaTargets.create({ work: 110, health: 0, family: 0, social: 0, learning: 0, leisure: 0, other: 0 }),
    ).toThrow(BadRequestException);
  });

  it('toPlain should return all fields', () => {
    const vo = LifeAreaTargets.create(valid);
    expect(vo.toPlain()).toEqual(valid);
  });
});
