import React from 'react';
import { createFileRoute } from '@tanstack/react-router';
import { LifeBalanceDashboard } from '@features/analytics/components/LifeBalanceDashboard';

export const Route = createFileRoute('/_authenticated/balance')({
  component: BalancePage,
});

function BalancePage(): React.JSX.Element {
  return (
    <div>
      <LifeBalanceDashboard />
    </div>
  );
}
