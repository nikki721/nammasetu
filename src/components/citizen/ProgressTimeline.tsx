import { useLanguage } from '../../hooks/useLanguage';
import { Check } from 'lucide-react';
import type { TimelineStep } from '../../services/timeline';
import { cn, formatDateTime } from '../../utils';

/** Vertical timeline of every step a report goes through. Done steps have a date when it is known. */
export function ProgressTimeline({ steps }: { steps: TimelineStep[] }) {
  const { translate, language } = useLanguage();
  return (
    <ol className="report-progress flex flex-col">
      {steps.map((step, i) => (
        <li key={step.key} data-state={step.state} className="relative flex gap-3 pb-5 last:pb-0" aria-current={step.state === 'current' ? 'step' : undefined}>
          {i < steps.length - 1 && (
            <span
              aria-hidden="true"
              className={cn('progress-connector absolute left-[13px] top-7 h-[calc(100%-1.75rem)] w-0.5', step.state === 'done' ? 'bg-forest-600' : 'bg-line')}
            />
          )}
          <span
            className={cn(
              'progress-marker z-10 flex h-7 w-7 shrink-0 items-center justify-center rounded-full border-2',
              step.state === 'done' && 'border-forest-600 bg-forest-600 text-white',
              step.state === 'current' && 'border-pending bg-pending-bg',
              step.state === 'upcoming' && 'border-line bg-white',
            )}
          >
            {step.state === 'done' ? (
              <Check size={16} aria-hidden="true" />
            ) : (
              <span className={cn('h-2.5 w-2.5 rounded-full', step.state === 'current' ? 'bg-pending' : 'bg-line')} aria-hidden="true" />
            )}
          </span>
          <div className="min-w-0 flex-1 pt-0.5">
            <p className={cn('flex flex-wrap items-center gap-2 text-body font-semibold', step.state === 'upcoming' && 'text-ink-soft')}>
              {translate(step.title)}
              {step.state === 'current' && (
                <span className="progress-label rounded-full bg-pending-bg px-2 py-0.5 text-caption font-medium text-pending-text">{translate('Current')}</span>
              )}
              <span className="sr-only">
                {step.state === 'done'
                  ? translate(', completed')
                  : step.state === 'current'
                    ? translate(', current step')
                    : translate(', not reached yet')}
              </span>
            </p>
            <p className={cn('text-caption', step.state === 'upcoming' ? 'text-ink-soft' : 'text-ink-soft')}>{translate(step.description)}</p>
            {step.note && <p className="mt-0.5 text-caption font-medium text-ink">{translate(step.note)}</p>}
            {step.at && step.state !== 'upcoming' && <p className="mt-0.5 text-caption text-ink-soft">{formatDateTime(step.at, language)}</p>}
          </div>
        </li>
      ))}
    </ol>
  );
}
