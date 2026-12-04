import type { LucideIcon } from 'lucide-react';
import { cn, type Tone } from '../../utils';
import { Card } from './Card';

const iconColour: Record<Tone, string> = {
  pending: 'bg-pending-bg text-pending-text',
  critical: 'bg-critical-bg text-critical-text',
  done: 'bg-done-bg text-done-text',
  neutral: 'bg-forest-50 text-forest-700',
};

const valueColour: Record<Tone, string> = {
  pending: 'text-pending',
  critical: 'text-critical',
  done: 'text-done',
  neutral: 'text-ink',
};

interface StatCardProps {
  label: string;
  value: number | string;
  tone?: Tone;
  icon?: LucideIcon;
  /** Short supporting text under the number. */
  hint?: string;
}

/** A single headline number. Use the tone that matches its meaning (pending, critical, done). */
export function StatCard({ label, value, tone = 'neutral', icon: Icon, hint }: StatCardProps) {
  return (
    <Card className="flex min-w-0 flex-col gap-2 !p-4">
      <div className="flex items-center justify-between gap-2 text-ink-soft">
        <span className="text-caption font-medium">{label}</span>
        {Icon && (
          <span className={cn('grid h-8 w-8 shrink-0 place-items-center rounded-control', iconColour[tone])}>
            <Icon size={17} aria-hidden="true" />
          </span>
        )}
      </div>
      <span className={cn('text-3xl font-semibold leading-tight tabular-nums', valueColour[tone])}>{value}</span>
      {hint && <span className="text-caption text-ink-soft">{hint}</span>}
    </Card>
  );
}
