import React from 'react';
import { createFileRoute } from '@tanstack/react-router';
import { AnalyticsDashboardPage } from '@features/analytics/pages/AnalyticsDashboardPage';

export const Route = createFileRoute('/_authenticated/analytics')({
  component: AnalyticsRoute,
});

function AnalyticsRoute(): React.JSX.Element {
  return <AnalyticsDashboardPage />;
}
