import {
  Bell,
  Calendar,
  CheckCheck,
  Compass,
  Heart,
  MessageCircle,
  MessageSquare,
  UserPlus,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import type { NotificationItem } from '../types';
import { formatPostTimestamp } from '../utils/dateTime';
import { Avatar } from './Avatar';

export function NotificationsPage() {
  const {
    notifications,
    unreadNotificationsCount,
    now,
    getUserById,
    markNotificationRead,
    markAllNotificationsRead,
    openUserProfile,
    openChatWithUser,
    openCircleDetails,
    navigateTo,
  } = useApp();

  const handleNotificationClick = async (item: NotificationItem) => {
    if (!item.read) {
      await markNotificationRead(item.id);
    }

    if (item.type === 'message' && item.actorId) {
      openChatWithUser(item.actorId);
    } else if (item.type === 'follow' && item.actorId) {
      openUserProfile(item.actorId);
    } else if (item.type === 'circle_join' && item.circleId) {
      openCircleDetails(item.circleId);
    } else if (item.type === 'event_register') {
      navigateTo('events');
    } else {
      navigateTo('feed');
    }
  };

  const getMeta = (type: NotificationItem['type']) => {
    switch (type) {
      case 'like':
        return { icon: Heart, label: 'liked your post' };
      case 'comment':
        return { icon: MessageCircle, label: 'commented on your post' };
      case 'follow':
        return { icon: UserPlus, label: 'started following you' };
      case 'message':
        return { icon: MessageSquare, label: 'sent you a message' };
      case 'circle_join':
        return { icon: Compass, label: 'Circle membership update' };
      case 'event_register':
        return { icon: Calendar, label: 'Event registration confirmed' };
    }
  };

  return (
    <div className="mx-auto max-w-3xl px-4 py-6 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Notifications
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Activity across your circles, events, posts, and messages appears here.
          </p>
        </div>

        {unreadNotificationsCount > 0 && (
          <button
            type="button"
            onClick={() => void markAllNotificationsRead()}
            className="inline-flex min-h-[40px] items-center gap-2 rounded-xl border border-indigo-200 bg-indigo-50 px-3.5 py-2 text-xs font-semibold text-indigo-700 transition-colors hover:bg-indigo-100 dark:border-indigo-800 dark:bg-indigo-950/70 dark:text-indigo-300 whitespace-nowrap shrink-0"
          >
            <CheckCheck className="h-4 w-4" />
            <span>Mark all as read</span>
          </button>
        )}
      </div>

      <div className="mt-5 overflow-hidden rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
        {notifications.length > 0 ? (
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {notifications.map((item) => {
              const actor = item.actorId ? getUserById(item.actorId) : undefined;
              const meta = getMeta(item.type);
              const Icon = meta.icon;

              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => void handleNotificationClick(item)}
                  className={`flex w-full items-start gap-3.5 px-4 py-4 text-left transition-colors sm:px-5 ${
                    !item.read
                      ? 'bg-indigo-50/50 hover:bg-indigo-50 dark:bg-indigo-950/40 dark:hover:bg-indigo-950/60'
                      : 'bg-white hover:bg-slate-50 dark:bg-slate-900 dark:hover:bg-slate-800/60'
                  }`}
                >
                  {actor ? (
                    <div className="relative shrink-0">
                      <Avatar src={actor.avatarUrl} name={actor.name} size="md" />
                      <span className="absolute -bottom-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full bg-indigo-50 text-indigo-600 ring-2 ring-white dark:bg-indigo-950 dark:text-indigo-400 dark:ring-slate-900">
                        <Icon className="h-3 w-3" />
                      </span>
                    </div>
                  ) : (
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-indigo-50 text-indigo-600 dark:bg-indigo-950/70 dark:text-indigo-400">
                      <Icon className="h-5 w-5" />
                    </div>
                  )}

                  <div className="min-w-0 flex-1">
                    {item.title ? (
                      <p className="text-sm font-semibold text-slate-900 dark:text-white">
                        {item.title}
                      </p>
                    ) : (
                      <p className="text-sm leading-snug text-slate-800 dark:text-slate-200">
                        <span className="font-semibold text-slate-900 dark:text-white">
                          {actor?.name || 'Member'}
                        </span>{' '}
                        {meta.label}
                      </p>
                    )}

                    {item.messagePreview && (
                      <p className="mt-1 truncate text-xs text-slate-600 dark:text-slate-400">
                        {item.messagePreview}
                      </p>
                    )}
                    <p className="mt-1 tabular-nums text-xs text-slate-400 dark:text-slate-500">
                      {formatPostTimestamp(item.createdAt, now)}
                    </p>
                  </div>

                  {!item.read && (
                    <span className="mt-1 shrink-0 text-xs font-semibold text-indigo-600 dark:text-indigo-400">
                      New
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        ) : (
          <div className="p-12 text-center">
            <Bell className="mx-auto h-8 w-8 text-indigo-600 dark:text-indigo-400" />
            <h2 className="mt-3 font-display text-base font-semibold text-slate-900 dark:text-white">
              No notifications yet
            </h2>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              Notifications will appear here when you join circles, register for events, or
              interact with members.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
