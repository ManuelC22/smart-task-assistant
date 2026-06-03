import React from 'react';
import { createFileRoute } from '@tanstack/react-router';
import { UserProfileForm } from '@features/profile/components/UserProfileForm';

export const Route = createFileRoute('/_authenticated/profile')({
  component: ProfilePage,
});

function ProfilePage(): React.JSX.Element {
  return (
    <div className="mx-auto max-w-lg">
      <UserProfileForm />
    </div>
  );
}
