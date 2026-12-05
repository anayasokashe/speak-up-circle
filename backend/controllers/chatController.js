import { all, get, run } from '../config/database.js';

function parseId(rawId) {
  const num = Number(rawId);
  return Number.isInteger(num) && num > 0 ? num : null;
}

export const chatController = {
  async getMyMessages(req, res, next) {
    try {
      const rows = await all(
        `SELECT id, sender_id, receiver_id, content, is_read, created_at
         FROM messages
         WHERE sender_id = ? OR receiver_id = ?
         ORDER BY created_at ASC, id ASC`,
        [req.user.id, req.user.id]
      );

      const messages = rows.map((m) => ({
        id: String(m.id),
        senderId: String(m.sender_id),
        receiverId: String(m.receiver_id),
        content: m.content,
        read: Boolean(m.is_read),
        createdAt: m.created_at,
      }));

      return res.status(200).json({ messages });
    } catch (error) {
      return next(error);
    }
  },

  async sendMessage(req, res, next) {
    try {
      const receiverId = parseId(req.body?.receiverId);
      const content = String(req.body?.content || '').trim();
      const createdAt = req.body?.createdAt
        ? new Date(req.body.createdAt).toISOString()
        : new Date().toISOString();

      if (!receiverId || !content) {
        return res
          .status(400)
          .json({ message: 'Valid receiverId and message content are required.' });
      }
      if (receiverId === req.user.id) {
        return res.status(400).json({ message: 'Cannot send a message to yourself.' });
      }

      const receiver = await get('SELECT id FROM users WHERE id = ?', [receiverId]);
      if (!receiver) {
        return res.status(404).json({ message: 'Recipient user not found.' });
      }

      const result = await run(
        `INSERT INTO messages (sender_id, receiver_id, content, is_read, created_at)
         VALUES (?, ?, ?, 0, ?)`,
        [req.user.id, receiverId, content, createdAt]
      );

      await run(
        'INSERT INTO notifications (user_id, title, message) VALUES (?, ?, ?)',
        [
          receiverId,
          `Message from ${req.user.name}`,
          content.slice(0, 100),
        ]
      );

      const row = await get('SELECT * FROM messages WHERE id = ?', [result.lastID]);
      return res.status(201).json({
        message: {
          id: String(row.id),
          senderId: String(row.sender_id),
          receiverId: String(row.receiver_id),
          content: row.content,
          read: Boolean(row.is_read),
          createdAt: row.created_at,
        },
      });
    } catch (error) {
      return next(error);
    }
  },

  async markConversationRead(req, res, next) {
    try {
      const partnerId = parseId(req.params.partnerId);
      if (!partnerId) {
        return res.status(400).json({ message: 'Invalid partner ID.' });
      }

      await run(
        `UPDATE messages SET is_read = 1
         WHERE sender_id = ? AND receiver_id = ? AND is_read = 0`,
        [partnerId, req.user.id]
      );

      return res.status(200).json({ message: 'Conversation marked as read.' });
    } catch (error) {
      return next(error);
    }
  },
};
