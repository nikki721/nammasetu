import type { LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';
import { Card } from './Card';

interface EmptyStateProps {
  icon: LucideIcon;
  title: string;
  message: string;
  /** Optional next step, usually a Button. An empty screen should invite action. */
  action?: ReactNode;
}

export function EmptyState({ icon: Icon, title, message, action }: EmptyStateProps) {
  return (
    <Card className="flex flex-col items-center gap-2 py-10 text-center text-ink-soft">
      <span className="flex h-14 w-14 items-center justify-center rounded-full bg-surface">
        <Icon size={28} aria-hidden="true" />
      </span>
      <p className="text-headline text-ink">{title}</p>
      <p className="max-w-sm">{message}</p>
      {action && <div className="mt-3">{action}</div>}
    </Card>
  );
}
