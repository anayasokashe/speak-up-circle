import { createId, dbAll, dbGet, dbRun } from '../config/database.js';

function formatNotification(row) {
  if (!row) {
    return null;
  }
  return {
    id: row.id,
    recipientId: row.user_id,
    user_id: row.user_id,
    actorId: row.actor_id || undefined,
    circleId: row.circle_id || undefined,
    eventId: row.event_id || undefined,
    postId: row.post_id || undefined,
    type: row.type,
    title: row.title,
    message: row.message,
    messagePreview: row.message,
    is_read: Boolean(row.is_read),
    read: Boolean(row.is_read),
    created_at: row.created_at,
    createdAt: row.created_at,
  };
}

export async function getNotificationsForUser(userId) {
  const rows = await dbAll(
    'SELECT * FROM Notifications WHERE user_id = ? ORDER BY created_at DESC',
    [userId]
  );
  return rows.map(formatNotification);
}

export async function createNotification({
  userId,
  actorId = null,
  circleId = null,
  eventId = null,
  postId = null,
  type = 'circle_join',
  title,
  message,
}) {
  const id = createId('notif');
  const createdAt = new Date().toISOString();
  await dbRun(
    `INSERT INTO Notifications (id, user_id, actor_id, circle_id, event_id, post_id, type, title, message, is_read, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 0, ?)`,
    [id, userId, actorId, circleId, eventId, postId, type, title, message, createdAt]
  );
  const row = await dbGet('SELECT * FROM Notifications WHERE id = ?', [id]);
  return formatNotification(row);
}

export async function markNotificationRead(notificationId, userId) {
  const result = await dbRun(
    'UPDATE Notifications SET is_read = 1 WHERE id = ? AND user_id = ?',
    [notificationId, userId]
  );
  if (result.changes === 0) {
    return null;
  }
  const row = await dbGet('SELECT * FROM Notifications WHERE id = ?', [notificationId]);
  return formatNotification(row);
}

export async function markAllNotificationsRead(userId) {
  await dbRun('UPDATE Notifications SET is_read = 1 WHERE user_id = ?', [userId]);
}
