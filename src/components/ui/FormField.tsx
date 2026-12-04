import { AlertCircle } from 'lucide-react';
import type { ReactNode } from 'react';
import { cn } from '../../utils';

export type FieldSize = 'md' | 'lg';

/**
 * Shared form styling. Inputs, textareas and selects all build on these so forms look identical.
 * md = 44px controls · lg = 56px controls with larger text (workers).
 */
export const controlHeight: Record<FieldSize, string> = {
  md: 'min-h-control text-body',
  lg: 'min-h-control-lg text-body-lg',
};

export function controlClass(invalid: boolean): string {
  return cn(
    'w-full rounded-control border bg-white px-3.5 text-ink shadow-card transition-colors placeholder:text-ink-faint',
    'hover:border-ink-faint focus:outline-none focus:ring-2 disabled:cursor-not-allowed disabled:bg-surface disabled:text-ink-faint',
    invalid ? 'border-critical focus:border-critical focus:ring-critical/25' : 'border-line focus:border-forest-600 focus:ring-forest-600/25',
  );
}

/** Builds the aria-describedby value linking a control to its hint and error text. */
export function describedBy(id: string, hint?: string, error?: string): string | undefined {
  const ids = [error && `${id}-error`, hint && `${id}-hint`].filter(Boolean);
  return ids.length ? ids.join(' ') : undefined;
}

interface FormFieldProps {
  id: string;
  label: string;
  hint?: string;
  error?: string;
  required?: boolean;
  size?: FieldSize;
  className?: string;
  children: ReactNode;
}

/** Label, control slot, hint and error message. Never use a bare input without this. */
export function FormField({ id, label, hint, error, required, size = 'md', className, children }: FormFieldProps) {
  return (
    <div className={cn('flex flex-col gap-1.5', className)}>
      <label htmlFor={id} className={cn('font-semibold text-ink', size === 'lg' ? 'text-body' : 'text-caption')}>
        {label}
        {required && (
          <span className="ml-0.5 text-critical" aria-hidden="true">
            *
          </span>
        )}
      </label>
      {children}
      {hint && !error && (
        <p id={`${id}-hint`} className="text-caption text-ink-soft">
          {hint}
        </p>
      )}
      {error && (
        <p id={`${id}-error`} role="alert" className="flex items-start gap-1.5 text-caption font-medium text-critical-text">
          <AlertCircle size={16} className="mt-0.5 shrink-0" aria-hidden="true" />
          {error}
        </p>
      )}
    </div>
  );
}
