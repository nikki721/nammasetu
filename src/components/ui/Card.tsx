import type { HTMLAttributes } from 'react';
import { cn } from '../../utils';

/** Base surface: white, subtle border and resting shadow. Padding p-4 (p-5 from sm). */
export function Card({ className, ...rest }: HTMLAttributes<HTMLDivElement>) {
  return <div className={cn('rounded-card border border-line bg-white p-4 shadow-card sm:p-5', className)} {...rest} />;
}
