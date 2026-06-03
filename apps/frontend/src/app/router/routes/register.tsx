import React from 'react';
import { createFileRoute } from '@tanstack/react-router';
import { RegisterForm } from '@features/auth/components/RegisterForm';
import { AuthLayout } from '@shared/components/layout/AppShell';

export const Route = createFileRoute('/register')({
  component: RegisterPage,
});

function RegisterPage(): React.JSX.Element {
  return (
    <AuthLayout>
      <RegisterForm />
    </AuthLayout>
  );
}
