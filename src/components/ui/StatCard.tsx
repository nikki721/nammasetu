import type { LucideIcon } from 'lucide-react';
import { cn, type Tone } from '../../utils';
import { Card } from './Card';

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
    <Card className="flex flex-col gap-1 !p-4">
      <div className="flex items-center justify-between gap-2 text-ink-soft">
        <span className="text-caption font-medium">{label}</span>
        {Icon && <Icon size={18} className="shrink-0" aria-hidden="true" />}
      </div>
      <span className={cn('text-3xl font-bold leading-tight', valueColour[tone])}>{value}</span>
      {hint && <span className="text-caption text-ink-soft">{hint}</span>}
    </Card>
  );
}
