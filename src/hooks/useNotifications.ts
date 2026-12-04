import { useCallback, useMemo } from 'react';
import { dataService } from '../services/dataService';
import { notificationService } from '../services/notificationService';
import type { Notification } from '../types';
import { useDataVersion } from './useDataVersion';
import { useSession } from './useSession';

/** The signed-in user's notifications, newest first, with the unread count. Updates live when data changes. */
export function useNotifications(): {
  notifications: Notification[];
  unreadCount: number;
  markRead: (id: string) => void;
  markAllRead: () => void;
} {
  const { user } = useSession();
  const version = useDataVersion();
  const userId = user?.id;

  const notifications = useMemo(
    () =>
      dataService.notifications
        .getAll()
        .filter((n) => n.userId === userId)
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [userId, version],
  );
  const markRead = useCallback((id: string) => notificationService.markRead(id), []);
  const markAllRead = useCallback(() => userId && notificationService.markAllRead(userId), [userId]);

  return { notifications, unreadCount: notifications.filter((n) => !n.read).length, markRead, markAllRead: markAllRead as () => void };
}
