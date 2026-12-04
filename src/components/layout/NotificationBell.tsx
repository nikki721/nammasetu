import { Bell } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../../hooks/useLanguage';
import { useNotifications } from '../../hooks/useNotifications';

/** Header bell for citizens: links to the notification centre and shows the unread count. */
export function NotificationBell() {
  const { t } = useLanguage();
  const { unreadCount } = useNotifications();
  const label = unreadCount > 0 ? `${t('nav.notifications')}, ${unreadCount} ${t('common.unread').toLowerCase()}` : t('nav.notifications');

  return (
    <Link
      to="/citizen/notifications"
      aria-label={label}
      title={t('nav.notifications')}
      className="relative inline-flex h-control-sm w-control-sm shrink-0 items-center justify-center rounded-control border border-line bg-white text-ink shadow-card transition-colors hover:bg-surface"
    >
      <Bell size={18} aria-hidden="true" />
      {unreadCount > 0 && (
        <span
          aria-hidden="true"
          className="absolute -right-1.5 -top-1.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-critical px-1 text-caption font-bold leading-none text-white"
        >
          {unreadCount > 99 ? '99+' : unreadCount}
        </span>
      )}
    </Link>
  );
}
