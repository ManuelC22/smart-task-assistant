export interface TimeSlotProps {
  startsAt: Date;
  endsAt: Date;
}

export class TimeSlot {
  readonly startsAt: Date;
  readonly endsAt: Date;

  private constructor(props: TimeSlotProps) {
    this.startsAt = props.startsAt;
    this.endsAt = props.endsAt;
  }

  static create(startsAt: Date, endsAt: Date): TimeSlot {
    if (endsAt <= startsAt) {
      throw new Error('TimeSlot endsAt must be after startsAt');
    }
    return new TimeSlot({ startsAt, endsAt });
  }

  durationMinutes(): number {
    return (this.endsAt.getTime() - this.startsAt.getTime()) / (1000 * 60);
  }

  overlapsWith(other: TimeSlot): boolean {
    return this.startsAt < other.endsAt && this.endsAt > other.startsAt;
  }

  contains(slot: TimeSlot): boolean {
    return this.startsAt <= slot.startsAt && this.endsAt >= slot.endsAt;
  }
}
