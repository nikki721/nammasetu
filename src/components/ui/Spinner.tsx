import { Loader2 } from 'lucide-react';
import { cn } from '../../utils';

/** Small animated loading indicator. Decorative; pair with text for screen readers. */
export function Spinner({ size = 20, className }: { size?: number; className?: string }) {
  return <Loader2 size={size} className={cn('animate-spin', className)} aria-hidden="true" />;
}
