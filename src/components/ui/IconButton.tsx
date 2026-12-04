import type { LucideIcon } from 'lucide-react';
import type { ButtonHTMLAttributes } from 'react';
import { cn } from '../../utils';
import type { ButtonSize } from './Button';

type IconButtonVariant = 'ghost' | 'secondary' | 'primary';

const variants: Record<IconButtonVariant, string> = {
  ghost: 'text-ink-soft hover:bg-surface hover:text-ink',
  secondary: 'border border-line bg-white text-ink shadow-card hover:bg-surface',
  primary: 'bg-forest-600 text-white hover:bg-forest-700',
};

const boxes: Record<ButtonSize, { box: string; icon: number }> = {
  sm: { box: 'h-control-sm w-control-sm', icon: 18 },
  md: { box: 'h-control w-control', icon: 20 },
  lg: { box: 'h-control-lg w-control-lg', icon: 28 },
};

interface IconButtonProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children'> {
  icon: LucideIcon;
  /** Required: icon-only buttons need an accessible name. Also used as the tooltip. */
  label: string;
  variant?: IconButtonVariant;
  size?: ButtonSize;
}

export function IconButton({ icon: Icon, label, variant = 'ghost', size = 'md', className, ...rest }: IconButtonProps) {
  const { box, icon } = boxes[size];
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      className={cn(
        'inline-flex shrink-0 items-center justify-center rounded-control transition-colors disabled:cursor-not-allowed disabled:opacity-50',
        variants[variant],
        box,
        className,
      )}
      {...rest}
    >
      <Icon size={icon} aria-hidden="true" />
    </button>
  );
}
