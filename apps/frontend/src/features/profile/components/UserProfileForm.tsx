import React, { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  userProfileEditSchema,
  type UserProfileEditFormValues,
} from '@shared/validation/onboarding.schemas';
import { useProfile, useUpdateProfile } from '../hooks/useProfile';
import { Input } from '@shared/components/ui/Input';
import { Button } from '@shared/components/ui/Button';
import { Alert } from '@shared/components/ui/Alert';

/** Common IANA timezone identifiers — extend as needed */
const COMMON_TIMEZONES = [
  'America/Bogota',
  'America/New_York',
  'America/Chicago',
  'America/Denver',
  'America/Los_Angeles',
  'America/Mexico_City',
  'America/Sao_Paulo',
  'Europe/Madrid',
  'Europe/London',
  'UTC',
];

export function UserProfileForm(): React.JSX.Element {
  const { profile, isLoading, error: loadError } = useProfile();
  const { updateProfile, isPending, error: updateError } = useUpdateProfile();
  const [success, setSuccess] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting, isDirty },
  } = useForm<UserProfileEditFormValues>({
    resolver: zodResolver(userProfileEditSchema),
  });

  // Populate form when profile data arrives
  useEffect(() => {
    if (profile) {
      reset({
        name: profile.name,
        timezone: profile.timezone,
        language: profile.language as 'es' | 'en',
      });
    }
  }, [profile, reset]);

  const onSubmit = async (values: UserProfileEditFormValues): Promise<void> => {
    setSuccess(false);
    try {
      await updateProfile(values);
      setSuccess(true);
      reset(values); // Mark form as clean after save
    } catch {
      // updateError is surfaced via hook — no extra state needed
    }
  };

  if (isLoading) {
    return (
      <div className="flex justify-center py-12" aria-label="Cargando perfil" role="status">
        <span className="h-8 w-8 animate-spin rounded-full border-4 border-blue-600 border-t-transparent" />
      </div>
    );
  }

  if (loadError) {
    return (
      <Alert variant="error">
        No se pudo cargar el perfil. Por favor recarga la página.
      </Alert>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h2 className="text-xl font-bold text-gray-900">Mi perfil</h2>
        <p className="mt-1 text-sm text-gray-500">Actualiza tu información personal.</p>
      </div>

      {success && (
        <Alert variant="success">Perfil actualizado correctamente.</Alert>
      )}
      {updateError && (
        <Alert variant="error">No se pudo actualizar el perfil. Intenta de nuevo.</Alert>
      )}

      <form
        onSubmit={(e) => void handleSubmit(onSubmit)(e)}
        noValidate
        aria-label="Formulario de perfil de usuario"
        className="flex flex-col gap-4"
      >
        <Input
          label="Nombre completo"
          type="text"
          autoComplete="name"
          required
          error={errors.name?.message}
          {...register('name')}
        />

        {/* Timezone selector */}
        <div className="flex flex-col gap-1">
          <label htmlFor="profile-timezone" className="text-sm font-medium text-gray-700">
            Zona horaria <span aria-hidden="true" className="text-red-500">*</span>
          </label>
          <select
            id="profile-timezone"
            aria-invalid={errors.timezone ? true : undefined}
            className={[
              'rounded-lg border px-3 py-2 text-sm text-gray-900',
              'focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent',
              errors.timezone ? 'border-red-500' : 'border-gray-300',
            ].join(' ')}
            {...register('timezone')}
          >
            <option value="">Selecciona una zona horaria</option>
            {COMMON_TIMEZONES.map((tz) => (
              <option key={tz} value={tz}>
                {tz}
              </option>
            ))}
          </select>
          {errors.timezone && (
            <p role="alert" className="text-xs text-red-600">
              {errors.timezone.message}
            </p>
          )}
        </div>

        {/* Language selector */}
        <div className="flex flex-col gap-1">
          <label htmlFor="profile-language" className="text-sm font-medium text-gray-700">
            Idioma <span aria-hidden="true" className="text-red-500">*</span>
          </label>
          <select
            id="profile-language"
            aria-invalid={errors.language ? true : undefined}
            className={[
              'rounded-lg border px-3 py-2 text-sm text-gray-900',
              'focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent',
              errors.language ? 'border-red-500' : 'border-gray-300',
            ].join(' ')}
            {...register('language')}
          >
            <option value="es">Español</option>
            <option value="en">English</option>
          </select>
          {errors.language && (
            <p role="alert" className="text-xs text-red-600">
              {errors.language.message}
            </p>
          )}
        </div>

        <Button
          type="submit"
          isLoading={isSubmitting || isPending}
          disabled={!isDirty}
          className="mt-2"
        >
          Guardar cambios
        </Button>
      </form>
    </div>
  );
}
