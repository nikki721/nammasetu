import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { cn } from '../../utils';
import { Spinner } from './Spinner';

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger';
export type ButtonSize = 'sm' | 'md' | 'lg';

interface StyleProps {
  variant?: ButtonVariant;
  size?: ButtonSize;
  fullWidth?: boolean;
  className?: string;
}

/**
 * Button sizes: sm 40px · md 44px (default) · lg 56px (workers, primary mobile actions).
 * Variants: primary (main action, one per screen) · secondary (alternative) · ghost (low emphasis) · danger (destructive).
 */
const variants: Record<ButtonVariant, string> = {
  primary: 'bg-forest-600 text-white hover:bg-forest-700',
  secondary: 'border border-line bg-white text-ink shadow-card hover:bg-surface',
  ghost: 'text-ink-soft hover:bg-surface hover:text-ink',
  danger: 'bg-critical text-white hover:bg-critical-text',
};

const sizes: Record<ButtonSize, string> = {
  sm: 'min-h-control-sm px-3 text-caption',
  md: 'min-h-control px-4 text-body',
  lg: 'min-h-control-lg px-6 text-body-lg',
};

/** Exposed so other elements (e.g. router links) can look exactly like a button. */
export function buttonClass({ variant = 'primary', size = 'md', fullWidth, className }: StyleProps): string {
  return cn(
    'inline-flex items-center justify-center gap-2 rounded-control font-semibold transition duration-200 active:scale-[.98]',
    'disabled:cursor-not-allowed disabled:opacity-50',
    variants[variant],
    sizes[size],
    fullWidth && 'w-full',
    className,
  );
}

interface ButtonProps extends StyleProps, Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'className'> {
  icon?: ReactNode;
  /** Shows a spinner and blocks clicks while an action is running. */
  loading?: boolean;
  children: ReactNode;
}

export function Button({ variant, size, fullWidth, className, icon, loading, disabled, children, ...rest }: ButtonProps) {
  return (
    <button
      type="button"
      className={buttonClass({ variant, size, fullWidth, className })}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      {...rest}
    >
      {loading ? <Spinner /> : icon}
      {children}
    </button>
  );
}

interface ButtonLinkProps extends StyleProps {
  to: string;
  /** Router navigation state, e.g. `{ fresh: true }`. */
  state?: unknown;
  icon?: ReactNode;
  children: ReactNode;
}

export function ButtonLink({ to, state, variant, size, fullWidth, className, icon, children }: ButtonLinkProps) {
  return (
    <Link to={to} state={state} className={buttonClass({ variant, size, fullWidth, className })}>
      {icon}
      {children}
    </Link>
  );
}
