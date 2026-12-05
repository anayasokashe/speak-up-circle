import { createId, dbAll, dbGet, dbRun } from '../config/database.js';

function formatMessage(row) {
  if (!row) {
    return null;
  }
  return {
    id: row.id,
    senderId: row.sender_id,
    receiverId: row.receiver_id,
    content: row.content,
    read: Boolean(row.is_read),
    createdAt: row.created_at,
  };
}

export async function getMessagesForUser(userId) {
  const rows = await dbAll(
    `SELECT * FROM Messages
     WHERE sender_id = ? OR receiver_id = ?
     ORDER BY created_at ASC`,
    [userId, userId]
  );
  return rows.map(formatMessage);
}

export async function createMessage({ senderId, receiverId, content }) {
  const id = createId('msg');
  const createdAt = new Date().toISOString();
  await dbRun(
    `INSERT INTO Messages (id, sender_id, receiver_id, content, is_read, created_at)
     VALUES (?, ?, ?, ?, 0, ?)`,
    [id, senderId, receiverId, content, createdAt]
  );
  const row = await dbGet('SELECT * FROM Messages WHERE id = ?', [id]);
  return formatMessage(row);
}

export async function markConversationMessagesRead(currentUserId, partnerId) {
  await dbRun(
    `UPDATE Messages
     SET is_read = 1
     WHERE sender_id = ? AND receiver_id = ? AND is_read = 0`,
    [partnerId, currentUserId]
  );
}
