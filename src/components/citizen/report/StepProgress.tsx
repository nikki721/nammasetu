import { useLanguage } from '../../../hooks/useLanguage';
import { cn } from '../../../utils';

interface StepProgressProps {
  current: number;
  total: number;
  title: string;
}

/** "Step 2 of 5" with a segmented bar. The title is the step's h2 so focus can move to it on every step change. */
export function StepProgress({ current, total, title }: StepProgressProps) {
  const { translate } = useLanguage();
  return (
    <div className="mb-5">
      <p className="text-caption font-semibold text-forest-700">{translate('Step {current} of {total}', { current, total })}</p>
      <div
        className="mt-2 flex gap-1.5"
        role="progressbar"
        aria-valuemin={1}
        aria-valuemax={total}
        aria-valuenow={current}
        aria-label={translate('Step {current} of {total}', { current, total })}
      >
        {Array.from({ length: total }, (_, i) => (
          <span key={i} className={cn('h-1.5 flex-1 rounded-full', i < current ? 'bg-forest-600' : 'bg-line')} />
        ))}
      </div>
      <h2 id="report-step-title" tabIndex={-1} className="mt-4 text-headline focus:outline-none">
        {title}
      </h2>
    </div>
  );
}
