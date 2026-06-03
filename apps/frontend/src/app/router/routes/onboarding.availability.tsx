import React from 'react';
import { createFileRoute } from '@tanstack/react-router';
import { AvailabilityForm } from '@features/onboarding/components/AvailabilityForm';
import { OnboardingLayout } from '@shared/components/layout/AppShell';

export const Route = createFileRoute('/onboarding/availability')({
  component: OnboardingAvailabilityPage,
});

function OnboardingAvailabilityPage(): React.JSX.Element {
  return (
    <OnboardingLayout currentStep={2} totalSteps={3} stepLabel="Disponibilidad">
      <AvailabilityForm />
    </OnboardingLayout>
  );
}
