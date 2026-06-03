import React from 'react';
import { createFileRoute } from '@tanstack/react-router';
import { ScheduleProfileForm } from '@features/onboarding/components/ScheduleProfileForm';
import { OnboardingLayout } from '@shared/components/layout/AppShell';

export const Route = createFileRoute('/onboarding/schedule')({
  component: OnboardingSchedulePage,
});

function OnboardingSchedulePage(): React.JSX.Element {
  return (
    <OnboardingLayout currentStep={1} totalSteps={3} stepLabel="Perfil de horario">
      <ScheduleProfileForm />
    </OnboardingLayout>
  );
}
