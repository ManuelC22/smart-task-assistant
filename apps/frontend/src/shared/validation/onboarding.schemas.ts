import { z } from 'zod';

// ── Schedule profile ─────────────────────────────────────────────────────────

export const scheduleProfileSchema = z.object({
  scheduleType: z.enum(['weekday_9h', 'monday_saturday_7h_8h', 'independent_flexible'], {
    error: 'Selecciona un tipo de horario',
  }),
});

export type ScheduleProfileFormValues = z.infer<typeof scheduleProfileSchema>;

// ── Availability windows ─────────────────────────────────────────────────────

const timeRegex = /^([01]\d|2[0-3]):([0-5]\d)$/;

const availabilityWindowSchema = z
  .object({
    dayOfWeek: z.enum([
      'monday',
      'tuesday',
      'wednesday',
      'thursday',
      'friday',
      'saturday',
      'sunday',
    ]),
    startTime: z.string().regex(timeRegex, 'Formato HH:mm requerido'),
    endTime: z.string().regex(timeRegex, 'Formato HH:mm requerido'),
  })
  .refine((w) => w.startTime < w.endTime, {
    message: 'La hora de inicio debe ser anterior a la hora de fin',
    path: ['endTime'],
  });

export const availabilitySchema = z.object({
  windows: z
    .array(availabilityWindowSchema)
    .min(1, 'Agrega al menos una ventana de disponibilidad'),
});

export type AvailabilityFormValues = z.infer<typeof availabilitySchema>;

// ── Life area targets — must sum to 100 ─────────────────────────────────────

const percentageField = z
  .number({ error: 'Ingresa un número' })
  .int('Debe ser un número entero')
  .min(0, 'El valor mínimo es 0')
  .max(100, 'El valor máximo es 100');

export const lifeAreaTargetsSchema = z
  .object({
    work: percentageField,
    personal: percentageField,
    health: percentageField,
    social: percentageField,
    leisure: percentageField,
  })
  .refine(
    (data) => data.work + data.personal + data.health + data.social + data.leisure === 100,
    { message: 'Los porcentajes deben sumar exactamente 100%' },
  );

export type LifeAreaTargetsFormValues = z.infer<typeof lifeAreaTargetsSchema>;

// ── Profile edit ─────────────────────────────────────────────────────────────

export const userProfileEditSchema = z.object({
  name: z.string().min(2, 'El nombre debe tener al menos 2 caracteres').max(100),
  timezone: z.string().min(1, 'La zona horaria es requerida'),
  language: z.enum(['es', 'en'], { error: 'Selecciona un idioma' }),
});

export type UserProfileEditFormValues = z.infer<typeof userProfileEditSchema>;
