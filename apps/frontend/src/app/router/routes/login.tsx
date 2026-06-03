import React from 'react';
import { createFileRoute } from '@tanstack/react-router';
import { LoginForm } from '@features/auth/components/LoginForm';
import { AuthLayout } from '@shared/components/layout/AppShell';

export const Route = createFileRoute('/login')({
  component: LoginPage,
});

function LoginPage(): React.JSX.Element {
  return (
    <AuthLayout>
      <LoginForm />
    </AuthLayout>
  );
}
