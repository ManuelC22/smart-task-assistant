import React from 'react';

interface ConflictIndicatorProps {
  count: number;
  descriptions: string[];
}

export function ConflictIndicator({ count, descriptions }: ConflictIndicatorProps): React.JSX.Element {
  if (count === 0) return <></>;

  return (
    <div
      role="alert"
      aria-label={`${count.toString()} conflicto${count > 1 ? 's' : ''} en el plan`}
      className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3"
    >
      <div className="flex items-start gap-2">
        <span aria-hidden="true" className="text-amber-500 text-lg leading-none">!</span>
        <div className="flex-1">
          <p className="text-sm font-semibold text-amber-800">
            {count} conflicto{count > 1 ? 's' : ''} detectado{count > 1 ? 's' : ''}
          </p>
          <ul className="mt-1 space-y-1">
            {descriptions.map((desc, i) => (
              <li key={i} className="text-xs text-amber-700">{desc}</li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
