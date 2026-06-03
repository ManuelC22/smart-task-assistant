import { BadRequestException } from '@nestjs/common';

export interface LifeAreaTargetsProps {
  work: number;
  health: number;
  family: number;
  social: number;
  learning: number;
  leisure: number;
  other: number;
}

const ALLOWED_DELTA = 0; // strict: must sum exactly to 100

export class LifeAreaTargets {
  readonly work: number;
  readonly health: number;
  readonly family: number;
  readonly social: number;
  readonly learning: number;
  readonly leisure: number;
  readonly other: number;

  private constructor(props: LifeAreaTargetsProps) {
    this.work = props.work;
    this.health = props.health;
    this.family = props.family;
    this.social = props.social;
    this.learning = props.learning;
    this.leisure = props.leisure;
    this.other = props.other;
  }

  static create(props: LifeAreaTargetsProps): LifeAreaTargets {
    const sum =
      props.work + props.health + props.family +
      props.social + props.learning + props.leisure + props.other;

    if (Math.abs(sum - 100) > ALLOWED_DELTA) {
      throw new BadRequestException(
        `Life area targets must sum to 100, got ${sum.toString()}`,
      );
    }

    const areas = [props.work, props.health, props.family, props.social, props.learning, props.leisure, props.other];
    if (areas.some((v) => v < 0 || v > 100)) {
      throw new BadRequestException('Each life area target must be between 0 and 100');
    }

    return new LifeAreaTargets(props);
  }

  toPlain(): LifeAreaTargetsProps {
    return {
      work: this.work,
      health: this.health,
      family: this.family,
      social: this.social,
      learning: this.learning,
      leisure: this.leisure,
      other: this.other,
    };
  }
}
