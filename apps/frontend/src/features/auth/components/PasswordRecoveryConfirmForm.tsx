import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Link, useRouter } from '@tanstack/react-router';
import {
  passwordRecoveryConfirmSchema,
  type PasswordRecoveryConfirmFormValues,
} from '@shared/validation/auth.schemas';
import { confirmPasswordRecovery } from '../api/auth.api';
import { Input } from '@shared/components/ui/Input';
import { Button } from '@shared/components/ui/Button';
import { Alert } from '@shared/components/ui/Alert';

interface PasswordRecoveryConfirmFormProps {
  /** Recovery token received via URL search param — read by the parent route */
  recoveryToken: string;
}

export function PasswordRecoveryConfirmForm({
  recoveryToken,
}: PasswordRecoveryConfirmFormProps): React.JSX.Element {
  const router = useRouter();
  const [serverError, setServerError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<PasswordRecoveryConfirmFormValues>({
    resolver: zodResolver(passwordRecoveryConfirmSchema),
  });

  const onSubmit = async (values: PasswordRecoveryConfirmFormValues): Promise<void> => {
    setServerError(null);
    try {
      await confirmPasswordRecovery({
        token: recoveryToken,
        newPassword: values.newPassword,
      });
      setSuccess(true);
      setTimeout(() => {
        void router.navigate({ to: '/login' });
      }, 2000);
    } catch {
      setServerError(
        'No se pudo restablecer la contraseña. El enlace puede haber expirado. Solicita uno nuevo.',
      );
    }
  };

  if (success) {
    return (
      <div className="flex flex-col gap-6 text-center">
        <h2 className="text-2xl font-bold text-gray-900">Contraseña actualizada</h2>
        <Alert variant="success">
          Tu contraseña se actualizó correctamente. Redirigiendo al inicio de sesión…
        </Alert>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="text-center">
        <h2 className="text-2xl font-bold text-gray-900">Nueva contraseña</h2>
        <p className="mt-1 text-sm text-gray-500">Elige una contraseña segura para tu cuenta.</p>
      </div>

      {serverError && <Alert variant="error">{serverError}</Alert>}

      <form
        onSubmit={(e) => void handleSubmit(onSubmit)(e)}
        noValidate
        aria-label="Formulario de nueva contraseña"
        className="flex flex-col gap-4"
      >
        <Input
          label="Nueva contraseña"
          type="password"
          autoComplete="new-password"
          required
          hint="Mínimo 8 caracteres, una mayúscula y un número"
          error={errors.newPassword?.message}
          {...register('newPassword')}
        />
        <Input
          label="Confirmar contraseña"
          type="password"
          autoComplete="new-password"
          required
          error={errors.confirmPassword?.message}
          {...register('confirmPassword')}
        />

        <Button type="submit" fullWidth isLoading={isSubmitting}>
          Actualizar contraseña
        </Button>
      </form>

      <p className="text-center text-sm text-gray-500">
        <Link to="/login" className="font-medium text-blue-600 hover:text-blue-700">
          Volver al inicio de sesión
        </Link>
      </p>
    </div>
  );
}
