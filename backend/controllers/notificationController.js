import { all, get, run } from '../config/database.js';

function parseId(rawId) {
  const num = Number(rawId);
  return Number.isInteger(num) && num > 0 ? num : null;
}

export const notificationController = {
  async getNotifications(req, res, next) {
    try {
      const rows = await all(
        `SELECT id, user_id, title, message, is_read, created_at
         FROM notifications
         WHERE user_id = ?
         ORDER BY created_at DESC`,
        [req.user.id]
      );

      const notifications = rows.map((row) => ({
        ...row,
        is_read: Boolean(row.is_read),
      }));

      return res.status(200).json({ notifications });
    } catch (error) {
      return next(error);
    }
  },

  async markAsRead(req, res, next) {
    try {
      const notificationId = parseId(req.params.id);
      if (!notificationId) {
        return res.status(400).json({ message: 'Invalid notification ID.' });
      }

      const existing = await get(
        'SELECT id, user_id FROM notifications WHERE id = ?',
        [notificationId]
      );
      if (!existing) {
        return res.status(404).json({ message: 'Notification not found.' });
      }
      if (existing.user_id !== req.user.id) {
        return res.status(403).json({ message: 'Access denied.' });
      }

      await run('UPDATE notifications SET is_read = 1 WHERE id = ? AND user_id = ?', [
        notificationId,
        req.user.id,
      ]);

      return res.status(200).json({ message: 'Notification marked as read.' });
    } catch (error) {
      return next(error);
    }
  },

  async markAllAsRead(req, res, next) {
    try {
      await run('UPDATE notifications SET is_read = 1 WHERE user_id = ?', [
        req.user.id,
      ]);
      return res.status(200).json({ message: 'All notifications marked as read.' });
    } catch (error) {
      return next(error);
    }
  },
};
