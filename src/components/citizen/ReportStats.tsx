import { useLanguage } from '../../hooks/useLanguage';
import { CheckCircle2, Clock, FileText, type LucideIcon } from 'lucide-react';
import { Link } from 'react-router-dom';
import { cn, type Tone } from '../../utils';
import { Card } from '../ui/Card';

const iconTones: Record<Tone, string> = {
  neutral: 'bg-forest-50 text-forest-600',
  pending: 'bg-pending-bg text-pending-text',
  critical: 'bg-critical-bg text-critical-text',
  done: 'bg-done-bg text-done-text',
};
const numberTones: Record<Tone, string> = { neutral: 'text-ink', pending: 'text-pending', critical: 'text-critical', done: 'text-done' };

interface StatLinkProps {
  label: string;
  value: number;
  icon: LucideIcon;
  tone: Tone;
  to: string;
}

function StatLink({ label, value, icon: Icon, tone, to }: StatLinkProps) {
  return (
    <Link to={to} className="flex flex-1 flex-col items-center gap-1 rounded-control px-1 py-2 text-center transition-colors hover:bg-surface">
      <span className={cn('flex h-10 w-10 items-center justify-center rounded-full', iconTones[tone])}>
        <Icon size={22} aria-hidden="true" />
      </span>
      <span className={cn('text-3xl font-bold leading-tight', numberTones[tone])}>{value}</span>
      <span className="text-caption font-medium text-ink-soft">{label}</span>
    </Link>
  );
}

/** Submitted / Active / Resolved counts. Each one opens My Reports with the matching filter. */
export function ReportStats({ submitted, active, resolved }: { submitted: number; active: number; resolved: number }) {
  const { translate } = useLanguage();
  return (
    <Card className="flex items-stretch gap-1 !p-2">
      <StatLink label={translate('Submitted')} value={submitted} icon={FileText} tone="neutral" to="/citizen/my-reports" />
      <StatLink label={translate('Active')} value={active} icon={Clock} tone="pending" to="/citizen/my-reports?filter=active" />
      <StatLink label={translate('Resolved')} value={resolved} icon={CheckCircle2} tone="done" to="/citizen/my-reports?filter=resolved" />
    </Card>
  );
}
