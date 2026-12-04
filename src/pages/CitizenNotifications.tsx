import { useLanguage } from '../hooks/useLanguage';
import { BellOff, CheckCheck } from 'lucide-react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { DemoControls } from '../components/citizen/DemoControls';
import { PageHeading } from '../components/layout/PageHeading';
import { Button } from '../components/ui/Button';
import { EmptyState } from '../components/ui/EmptyState';
import { NotificationItem } from '../components/ui/NotificationItem';
import { useNotifications } from '../hooks/useNotifications';
import { cn } from '../utils';
import type { Notification } from '../types';

/**
 * /citizen/notifications: the notification centre. Notifications are created by the notification service
 * from changes in the shared data (and a few mock ones in the seed). Tapping one marks it read and opens
 * the related report. `?filter=unread` shows unread only.
 */
export function CitizenNotifications() {
  const { translate } = useLanguage();
  const { notifications, unreadCount, markRead, markAllRead } = useNotifications();
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const unreadOnly = params.get('filter') === 'unread';
  const shown = unreadOnly ? notifications.filter((n) => !n.read) : notifications;

  const open = (n: Notification) => {
    markRead(n.id);
    navigate(n.issueId ? `/citizen/my-reports/${n.issueId}` : '/citizen/community');
  };

  const tabs = [
    { label: `All (${notifications.length})`, to: '/citizen/notifications', selected: !unreadOnly },
    { label: `Unread (${unreadCount})`, to: '/citizen/notifications?filter=unread', selected: unreadOnly },
  ];

  return (
    <>
      <PageHeading title={translate('Notifications')} subtitle={translate('Updates about your reports.')} />

      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <nav aria-label={translate('Filter notifications')} className="flex gap-2">
          {tabs.map((tab) => (
            <Link
              key={tab.to}
              to={tab.to}
              replace
              aria-current={tab.selected ? 'page' : undefined}
              className={cn(
                'flex min-h-control items-center rounded-full border px-4 text-body font-semibold transition-colors',
                tab.selected ? 'border-forest-600 bg-forest-600 text-white' : 'border-line bg-white text-ink-soft hover:bg-surface',
              )}
            >
              {translate(tab.label)}
            </Link>
          ))}
        </nav>
        {unreadCount > 0 && (
          <Button variant="ghost" size="sm" icon={<CheckCheck size={18} aria-hidden="true" />} onClick={markAllRead}>
            {translate('Mark all as read')}
          </Button>
        )}
      </div>

      <p className="sr-only" role="status" aria-live="polite">
        {unreadCount} unread {unreadCount === 1 ? 'notification' : 'notifications'}
      </p>

      {notifications.length === 0 ? (
        <EmptyState
          icon={BellOff}
          title={translate('No notifications yet')}
          message={translate('When something happens to one of your reports, you will see it here.')}
        />
      ) : shown.length === 0 ? (
        <EmptyState
          icon={CheckCheck}
          title={translate('You are all caught up')}
          message={translate('You have read every notification.')}
          action={
            <Button variant="secondary" onClick={() => navigate('/citizen/notifications', { replace: true })}>
              {translate('Show all notifications')}
            </Button>
          }
        />
      ) : (
        <ul className="flex flex-col gap-3">
          {shown.map((n) => (
            <li key={n.id}>
              <NotificationItem notification={n} onSelect={open} />
            </li>
          ))}
        </ul>
      )}

      <div className="mt-8">
        <DemoControls />
      </div>
    </>
  );
}
