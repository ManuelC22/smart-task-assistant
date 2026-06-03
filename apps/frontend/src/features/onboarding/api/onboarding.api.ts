import { httpClient } from '@shared/lib/http-client';
import type { AvailabilityWindow, LifeAreaTargets, ScheduleType } from '@shared/types/domain';

export interface UpdateScheduleProfilePayload {
  scheduleType: ScheduleType;
}

export interface UpdateAvailabilityPayload {
  windows: AvailabilityWindow[];
}

export async function updateScheduleProfile(payload: UpdateScheduleProfilePayload): Promise<void> {
  await httpClient.put('/users/me/schedule-profile', payload);
}

export async function updateAvailability(payload: UpdateAvailabilityPayload): Promise<void> {
  await httpClient.put('/users/me/availability', payload.windows);
}

export async function updateLifeAreaTargets(payload: LifeAreaTargets): Promise<void> {
  await httpClient.put('/users/me/life-area-targets', payload);
}
