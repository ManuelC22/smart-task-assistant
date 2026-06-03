import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Link } from '@tanstack/react-router';
import {
  passwordRecoveryRequestSchema,
  type PasswordRecoveryRequestFormValues,
} from '@shared/validation/auth.schemas';
import { requestPasswordRecovery } from '../api/auth.api';
import { Input } from '@shared/components/ui/Input';
import { Button } from '@shared/components/ui/Button';
import { Alert } from '@shared/components/ui/Alert';

export function PasswordRecoveryRequestForm(): React.JSX.Element {
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<PasswordRecoveryRequestFormValues>({
    resolver: zodResolver(passwordRecoveryRequestSchema),
  });

  const onSubmit = async (values: PasswordRecoveryRequestFormValues): Promise<void> => {
    setError(null);
    try {
      await requestPasswordRecovery({ email: values.email });
    } catch {
      // Intentionally silenced — we always show the same confirmation message
      // to avoid revealing whether an account exists for a given email.
    } finally {
      // Always show the same success message regardless of the outcome
      setSubmitted(true);
    }
  };

  if (submitted) {
    return (
      <div className="flex flex-col gap-6 text-center">
        <h2 className="text-2xl font-bold text-gray-900">Revisa tu correo</h2>
        <Alert variant="info">
          Si existe una cuenta asociada a esa dirección, recibirás un correo con instrucciones
          para restablecer tu contraseña en los próximos minutos.
        </Alert>
        <Link to="/login" className="text-sm font-medium text-blue-600 hover:text-blue-700">
          Volver al inicio de sesión
        </Link>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="text-center">
        <h2 className="text-2xl font-bold text-gray-900">Recuperar contraseña</h2>
        <p className="mt-1 text-sm text-gray-500">
          Ingresa tu correo y te enviaremos instrucciones.
        </p>
      </div>

      {error && <Alert variant="error">{error}</Alert>}

      <form
        onSubmit={(e) => void handleSubmit(onSubmit)(e)}
        noValidate
        aria-label="Formulario de recuperación de contraseña"
        className="flex flex-col gap-4"
      >
        <Input
          label="Correo electrónico"
          type="email"
          autoComplete="email"
          required
          error={errors.email?.message}
          {...register('email')}
        />

        <Button type="submit" fullWidth isLoading={isSubmitting}>
          Enviar instrucciones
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
