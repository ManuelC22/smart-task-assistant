import React from 'react';
import { createFileRoute } from '@tanstack/react-router';
import { LifeAreaTargetsForm } from '@features/onboarding/components/LifeAreaTargetsForm';
import { OnboardingLayout } from '@shared/components/layout/AppShell';

export const Route = createFileRoute('/onboarding/life-balance')({
  component: OnboardingLifeBalancePage,
});

function OnboardingLifeBalancePage(): React.JSX.Element {
  return (
    <OnboardingLayout currentStep={3} totalSteps={3} stepLabel="Balance de vida">
      <LifeAreaTargetsForm />
    </OnboardingLayout>
  );
}
