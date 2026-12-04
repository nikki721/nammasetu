import { useLanguage } from '../../hooks/useLanguage';
import { cn } from '../../utils';
import { Spinner } from './Spinner';

/** Centered spinner with a message. `fullPage` fills most of the screen (route-level loading). */
export function LoadingState({ message, fullPage = false }: { message?: string; fullPage?: boolean }) {
  const { t } = useLanguage();
  return (
    <div
      role="status"
      aria-live="polite"
      className={cn('flex flex-col items-center justify-center gap-3 py-12 text-ink-soft', fullPage && 'min-h-[60vh]')}
    >
      <Spinner size={32} className="text-forest-600" />
      <p>{message ?? t('common.loading')}</p>
    </div>
  );
}
