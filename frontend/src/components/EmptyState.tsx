import type { ReactNode } from 'react';

interface EmptyStateProps {
  icon?: ReactNode;
  title: string;
  subtitle?: string;
  action?: ReactNode;
}

export function EmptyState({ icon, title, subtitle, action }: EmptyStateProps) {
  return (
    <div className="has-text-centered py-6">
      {icon && (
        <div className="mb-3 has-text-grey-light is-flex is-justify-content-center">{icon}</div>
      )}
      <p className="has-text-weight-semibold">{title}</p>
      {subtitle && <p className="is-size-7 has-text-grey mt-1">{subtitle}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}
