import { cn } from '../../utils';

interface ProgressBarProps {
  /** 0 to 100 */
  value: number;
  /** Accessible name, e.g. "Photo upload progress". */
  label: string;
  className?: string;
}

/** Determinate progress bar. */
export function ProgressBar({ value, label, className }: ProgressBarProps) {
  const pct = Math.max(0, Math.min(100, Math.round(value)));
  return (
    <div role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={100} aria-valuenow={pct} className={cn('h-3 w-full overflow-hidden rounded-full bg-line', className)}>
      <div className="h-full rounded-full bg-forest-600 transition-[width] duration-150 ease-out" style={{ width: `${pct}%` }} />
    </div>
  );
}
