import { useLanguage } from '../../hooks/useLanguage';
import { AlertTriangle } from 'lucide-react';
import type { ReactNode } from 'react';
import type { IssueStatus, Severity } from '../../types';
import { cn, priorityMeta, severityMeta, statusMeta, type Tone } from '../../utils';

const tones: Record<Tone, string> = {
  pending: 'bg-pending-bg text-pending-text',
  critical: 'bg-critical-bg text-critical-text',
  done: 'bg-done-bg text-done-text',
  neutral: 'bg-surface text-ink-soft',
};

export function Badge({ tone = 'neutral', children, className }: { tone?: Tone; children: ReactNode; className?: string }) {
  return (
    <span className={cn('inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-caption font-medium', tones[tone], className)}>
      {children}
    </span>
  );
}

/** Where an issue is in its life cycle. Tone comes from `statusMeta`. */
export function StatusBadge({ status, className }: { status: IssueStatus; className?: string }) {
  const { translate } = useLanguage();
  const { label, tone } = statusMeta[status];
  return (
    <Badge tone={tone} className={className}>
      {translate(label)}
    </Badge>
  );
}

/** How urgent an issue is: P1 Critical to P4 Low. Critical also shows an icon so it is not colour-only. */
export function PriorityBadge({ priority, className }: { priority: Severity; className?: string }) {
  const { translate } = useLanguage();
  const { code, label, tone } = priorityMeta[priority];
  return (
    <Badge tone={tone} className={className}>
      {priority === 'critical' && <AlertTriangle size={14} aria-hidden="true" />}
      {code} {translate(label)}
    </Badge>
  );
}

/** Kept for compatibility. Prefer `PriorityBadge` in new UI. */
export function SeverityBadge({ severity }: { severity: Severity }) {
  const { translate } = useLanguage();
  const { label, tone } = severityMeta[severity];
  return <Badge tone={tone}>{translate('{label} severity', { label: translate(label) })}</Badge>;
}
