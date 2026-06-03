import { TimeSlot } from '../../domain/value-objects/time-slot.vo';

export interface IBusyBlockPort {
  getBusyBlocks(userId: string, from: Date, to: Date): Promise<TimeSlot[]>;
}

export const BUSY_BLOCK_PORT = Symbol('IBusyBlockPort');
