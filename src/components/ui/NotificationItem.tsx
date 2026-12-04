import {
  BadgeCheck,
  Building2,
  Camera,
  CheckCircle2,
  ChevronRight,
  ClipboardList,
  FilePlus2,
  Info,
  RotateCcw,
  UserCheck,
  Users,
  Wrench,
  type LucideIcon,
} from 'lucide-react';
import { useLanguage } from '../../hooks/useLanguage';
import type { Notification, NotificationEvent, NotificationType } from '../../types';
import { cn, formatRelative, type Tone } from '../../utils';

const types: Record<NotificationType, { icon: LucideIcon; tone: Tone }> = {
  issue_update: { icon: Info, tone: 'neutral' },
  assignment: { icon: ClipboardList, tone: 'pending' },
  resolution: { icon: CheckCircle2, tone: 'done' },
  community: { icon: Users, tone: 'neutral' },
};

/** Icon per event. Notifications without an event (community) use the coarser type above. */
const events: Record<NotificationEvent, { icon: LucideIcon; tone: Tone }> = {
  report_submitted: { icon: FilePlus2, tone: 'neutral' },
  report_verified: { icon: BadgeCheck, tone: 'done' },
  department_assigned: { icon: Building2, tone: 'pending' },
  worker_assigned: { icon: UserCheck, tone: 'pending' },
  work_started: { icon: Wrench, tone: 'pending' },
  completion_photo_submitted: { icon: Camera, tone: 'pending' },
  issue_resolved: { icon: CheckCircle2, tone: 'done' },
  issue_reopened: { icon: RotateCcw, tone: 'critical' },
};

// Older notifications contain rendered English messages, without structured event details.
const eventMessages: Record<NotificationEvent, string> = {
  report_submitted: 'Your report was received. Follow its progress in My Reports.',
  report_verified: 'An officer has checked your report and it is now under review.',
  department_assigned: 'Your report has been sent to the relevant department.',
  worker_assigned: 'A worker has been assigned to your report.',
  work_started: 'Work on your report has started at the location.',
  completion_photo_submitted: 'The worker uploaded a photograph of the finished work. It is being checked before your report is closed.',
  issue_resolved: 'Your report has been resolved. Thank you for helping.',
  issue_reopened: 'Your report was reopened and will be looked at again.',
};

const iconTones: Record<Tone, string> = {
  neutral: 'bg-forest-50 text-forest-600',
  pending: 'bg-pending-bg text-pending-text',
  critical: 'bg-critical-bg text-critical-text',
  done: 'bg-done-bg text-done-text',
};

interface NotificationItemProps {
  notification: Notification;
  /** When provided the whole item is a button (e.g. open the related issue). */
  onSelect?: (notification: Notification) => void;
}

export function NotificationItem({ notification, onSelect }: NotificationItemProps) {
  const { translate, t, language } = useLanguage();
  const { icon: Icon, tone } = notification.event ? events[notification.event] : types[notification.type];

  const body = (
    <>
      <span className={cn('flex h-10 w-10 shrink-0 items-center justify-center rounded-full', iconTones[tone])}>
        <Icon size={20} aria-hidden="true" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="flex flex-wrap items-start justify-between gap-x-3 gap-y-1">
          <span className={cn('block leading-snug', notification.read ? 'font-medium' : 'font-bold')}>{translate(notification.title)}</span>
          <span className="shrink-0 text-caption text-ink-soft">{formatRelative(notification.createdAt, undefined, language)}</span>
        </span>
        <span className="mt-0.5 block text-caption text-ink-soft">
          {language === 'kn' && notification.event ? translate(eventMessages[notification.event]) : translate(notification.message)}
        </span>
        {notification.issueId && (
          <span className="mt-1 block break-all text-caption text-ink-soft">
            {translate('Report ID:')} {notification.issueId}
          </span>
        )}
      </span>
      {!notification.read && (
        <span className="mt-2 h-2.5 w-2.5 shrink-0 rounded-full bg-forest-600">
          <span className="sr-only">{t('common.unread')}</span>
        </span>
      )}
      {onSelect && <ChevronRight size={20} className="mt-1.5 shrink-0 text-ink-faint" aria-hidden="true" />}
    </>
  );

  const shared = cn(
    'flex w-full items-start gap-3 rounded-card border p-4 text-left shadow-card',
    notification.read ? 'border-line bg-white' : 'border-forest-200 bg-forest-50/60',
  );

  return onSelect ? (
    <button type="button" className={cn(shared, 'transition-colors hover:border-forest-500')} onClick={() => onSelect(notification)}>
      {body}
    </button>
  ) : (
    <div className={shared}>{body}</div>
  );
}
