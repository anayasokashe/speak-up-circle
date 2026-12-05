import type { NotificationItem, NotificationType } from '../types';
import { apiRequest, normalizeTimestamp } from './apiClient';

interface BackendNotificationDto {
  id: number | string;
  user_id: number | string;
  title: string;
  message: string;
  is_read: boolean | number;
  created_at: string;
}

function inferNotificationType(title: string): NotificationType {
  const lower = title.toLowerCase();
  if (lower.includes('registered')) return 'event_register';
  if (lower.includes('message')) return 'message';
  if (lower.includes('follower')) return 'follow';
  if (lower.includes('comment')) return 'comment';
  if (lower.includes('like')) return 'like';
  return 'circle_join';
}

export const notificationService = {
  async getNotifications(_userId: string): Promise<NotificationItem[]> {
    const res = await apiRequest<{ notifications: BackendNotificationDto[] }>(
      '/notifications'
    );
    return res.notifications.map((n) => ({
      id: String(n.id),
      recipientId: String(n.user_id),
      type: inferNotificationType(n.title),
      title: n.title,
      messagePreview: n.message,
      createdAt: normalizeTimestamp(n.created_at),
      read: Boolean(n.is_read),
    }));
  },

  async markAsRead(notificationId: string): Promise<void> {
    await apiRequest<{ message: string }>(`/notifications/${notificationId}/read`, {
      method: 'PATCH',
    });
  },

  async markAllAsRead(_userId: string): Promise<void> {
    await apiRequest<{ message: string }>('/notifications/read-all', {
      method: 'PATCH',
    });
  },
};
