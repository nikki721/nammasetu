import type { LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';
import { cn, type Tone } from '../../utils';
import { Card } from './Card';

const iconTones: Record<Tone, string> = {
  neutral: 'bg-forest-50 text-forest-600',
  pending: 'bg-pending-bg text-pending-text',
  critical: 'bg-critical-bg text-critical-text',
  done: 'bg-done-bg text-done-text',
};

interface InfoCardProps {
  title: string;
  description?: string;
  icon?: LucideIcon;
  tone?: Tone;
  /** Extra content under the description. */
  children?: ReactNode;
  /** Footer slot, usually a Button. */
  action?: ReactNode;
  className?: string;
}

/** General-purpose card: optional icon, title, description, body and action. */
export function InfoCard({ title, description, icon: Icon, tone = 'neutral', children, action, className }: InfoCardProps) {
  return (
    <Card className={cn('flex gap-3', className)}>
      {Icon && (
        <span className={cn('flex h-10 w-10 shrink-0 items-center justify-center rounded-control', iconTones[tone])}>
          <Icon size={22} aria-hidden="true" />
        </span>
      )}
      <div className="min-w-0 flex-1">
        <h3 className="text-body font-semibold leading-snug">{title}</h3>
        {description && <p className="mt-0.5 text-caption text-ink-soft">{description}</p>}
        {children && <div className="mt-3">{children}</div>}
        {action && <div className="mt-4">{action}</div>}
      </div>
    </Card>
  );
}
