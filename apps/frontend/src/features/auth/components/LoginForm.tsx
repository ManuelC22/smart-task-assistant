import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Link, useRouter } from '@tanstack/react-router';
import { loginSchema, type LoginFormValues } from '@shared/validation/auth.schemas';
import { useAuthContext } from '../hooks/useAuthContext';
import { Input } from '@shared/components/ui/Input';
import { Button } from '@shared/components/ui/Button';
import { Alert } from '@shared/components/ui/Alert';

export function LoginForm(): React.JSX.Element {
  const router = useRouter();
  const { login } = useAuthContext();
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = async (values: LoginFormValues): Promise<void> => {
    setServerError(null);
    try {
      const response = await login({ email: values.email, password: values.password });
      // Redirect to onboarding if not completed, else to dashboard
      if (!response.user.onboardingCompleted) {
        void router.navigate({ to: '/onboarding/schedule' });
      } else {
        void router.navigate({ to: '/' });
      }
    } catch {
      // Generic error — never reveal whether the email exists or not
      setServerError('Credenciales incorrectas. Verifica tu correo y contraseña.');
    }
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="text-center">
        <h2 className="text-2xl font-bold text-gray-900">Iniciar sesión</h2>
        <p className="mt-1 text-sm text-gray-500">Bienvenido de vuelta</p>
      </div>

      {serverError && <Alert variant="error">{serverError}</Alert>}

      <form
        onSubmit={(e) => void handleSubmit(onSubmit)(e)}
        noValidate
        aria-label="Formulario de inicio de sesión"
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
        <Input
          label="Contraseña"
          type="password"
          autoComplete="current-password"
          required
          error={errors.password?.message}
          {...register('password')}
        />

        <div className="flex justify-end">
          <Link
            to="/forgot-password"
            className="text-sm text-blue-600 hover:text-blue-700"
          >
            ¿Olvidaste tu contraseña?
          </Link>
        </div>

        <Button type="submit" fullWidth isLoading={isSubmitting}>
          Iniciar sesión
        </Button>
      </form>

      <p className="text-center text-sm text-gray-500">
        ¿No tienes cuenta?{' '}
        <Link to="/register" className="font-medium text-blue-600 hover:text-blue-700">
          Regístrate
        </Link>
      </p>
    </div>
  );
}
