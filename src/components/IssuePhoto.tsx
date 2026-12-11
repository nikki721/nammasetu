import { useLanguage } from '../hooks/useLanguage';
import { Camera, ImageOff } from 'lucide-react';
import { useIssuePhoto } from '../hooks/useIssuePhoto';
import type { CivicIssue } from '../types';
import { cn } from '../utils';

interface IssuePhotoProps {
  issue: CivicIssue;
  alt?: string;
  /** card: fixed-height crop for lists · hero: whole photo at its natural shape, for detail pages. */
  variant?: 'card' | 'hero';
  /** Show a "no photo" box instead of nothing when the issue has no photo (keeps list cards aligned). */
  placeholder?: boolean;
}

const frame = { card: 'h-40', hero: 'min-h-48' } as const;

/** Shows an issue's photo (from IndexedDB or a data URL), with loading and "not available" states. */
export function IssuePhoto({ issue, alt, variant = 'card', placeholder = false }: IssuePhotoProps) {
  const { translate } = useLanguage();
  const photo = useIssuePhoto(issue);
  if (photo.status === 'none') {
    if (!placeholder) return null;
    return (
      <div
        className={cn(
          'flex w-full flex-col items-center justify-center gap-1 rounded-control border border-dashed border-line bg-surface text-sm text-ink-soft',
          frame[variant],
        )}
      >
        <Camera size={24} aria-hidden="true" /> {translate('No photo with this report')}
      </div>
    );
  }
  if (photo.status === 'loading') return <div className={cn('w-full animate-pulse rounded-control bg-surface', frame[variant])} aria-hidden="true" />;
  if (photo.status === 'missing') {
    return (
      <div
        className={cn(
          'flex w-full items-center justify-center gap-2 rounded-control border border-dashed border-line bg-surface text-sm text-ink-soft',
          frame[variant] === 'h-40' ? 'h-24' : 'min-h-32',
        )}
      >
        <ImageOff size={18} aria-hidden="true" /> {translate('Photo not available on this device')}
      </div>
    );
  }
  return (
    <img
      src={photo.url}
      alt={alt ?? `Photo of ${issue.title}`}
      className={cn(
        'w-full rounded-control border border-line bg-surface',
        variant === 'card' ? 'h-40 object-cover' : 'max-h-[28rem] object-contain',
      )}
    />
  );
}
