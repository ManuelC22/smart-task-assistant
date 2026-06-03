import React from 'react';
import { createFileRoute } from '@tanstack/react-router';
import { PasswordRecoveryRequestForm } from '@features/auth/components/PasswordRecoveryRequestForm';
import { AuthLayout } from '@shared/components/layout/AppShell';

export const Route = createFileRoute('/forgot-password')({
  component: ForgotPasswordPage,
});

function ForgotPasswordPage(): React.JSX.Element {
  return (
    <AuthLayout>
      <PasswordRecoveryRequestForm />
    </AuthLayout>
  );
}
