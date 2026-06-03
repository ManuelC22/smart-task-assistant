import React from 'react';
import { createFileRoute, Navigate } from '@tanstack/react-router';
import { z } from 'zod';
import { PasswordRecoveryConfirmForm } from '@features/auth/components/PasswordRecoveryConfirmForm';
import { AuthLayout } from '@shared/components/layout/AppShell';

const resetPasswordSearchSchema = z.object({
  token: z.string().min(1),
});

export const Route = createFileRoute('/reset-password')({
  validateSearch: (search) => {
    const result = resetPasswordSearchSchema.safeParse(search);
    if (!result.success) return { token: '' };
    return result.data;
  },
  component: ResetPasswordPage,
});

function ResetPasswordPage(): React.JSX.Element {
  const { token } = Route.useSearch();

  // P1-FE-011: the token is read from search params only transiently here —
  // it is passed to the form for a single POST and never stored or logged.
  if (!token) {
    return <Navigate to="/forgot-password" replace />;
  }

  return (
    <AuthLayout>
      <PasswordRecoveryConfirmForm recoveryToken={token} />
    </AuthLayout>
  );
}
