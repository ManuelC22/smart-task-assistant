import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Link, useRouter } from '@tanstack/react-router';
import { registerSchema, type RegisterFormValues } from '@shared/validation/auth.schemas';
import { registerUser } from '../api/auth.api';
import { Input } from '@shared/components/ui/Input';
import { Button } from '@shared/components/ui/Button';
import { Alert } from '@shared/components/ui/Alert';

export function RegisterForm(): React.JSX.Element {
  const router = useRouter();
  const [serverError, setServerError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
  });

  const onSubmit = async (values: RegisterFormValues): Promise<void> => {
    setServerError(null);
    try {
      await registerUser({
        name: values.name,
        email: values.email,
        password: values.password,
      });
      setSuccess(true);
      // Redirect to login after brief success message
      setTimeout(() => {
        void router.navigate({ to: '/login' });
      }, 1500);
    } catch {
      // Generic message — never reveal whether the email already exists
      setServerError('No se pudo completar el registro. Intenta de nuevo más tarde.');
    }
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="text-center">
        <h2 className="text-2xl font-bold text-gray-900">Crear cuenta</h2>
        <p className="mt-1 text-sm text-gray-500">Organiza tus tareas de forma inteligente</p>
      </div>

      {serverError && <Alert variant="error">{serverError}</Alert>}
      {success && <Alert variant="success">Cuenta creada. Redirigiendo al inicio de sesión…</Alert>}

      <form
        onSubmit={(e) => void handleSubmit(onSubmit)(e)}
        noValidate
        aria-label="Formulario de registro"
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
        <Input
          label="Correo electrónico"
          type="email"
          autoComplete="email"
          required
          error={errors.email?.message}
          {...register('email')}
        />
        <Input
          label="Contraseña"
          type="password"
          autoComplete="new-password"
          required
          hint="Mínimo 8 caracteres, una mayúscula y un número"
          error={errors.password?.message}
          {...register('password')}
        />
        <Input
          label="Confirmar contraseña"
          type="password"
          autoComplete="new-password"
          required
          error={errors.confirmPassword?.message}
          {...register('confirmPassword')}
        />

        <Button
          type="submit"
          fullWidth
          isLoading={isSubmitting}
          disabled={success}
          className="mt-2"
        >
          Crear cuenta
        </Button>
      </form>

      <p className="text-center text-sm text-gray-500">
        ¿Ya tienes cuenta?{' '}
        <Link to="/login" className="font-medium text-blue-600 hover:text-blue-700">
          Inicia sesión
        </Link>
      </p>
    </div>
  );
}
