import { createId, dbAll, dbGet, dbRun } from '../config/database.js';

function formatAnnouncement(row) {
  if (!row) {
    return null;
  }
  return {
    id: row.id,
    circle_id: row.circle_id,
    circleId: row.circle_id,
    authorId: row.author_id || undefined,
    title: row.title,
    description: row.description,
    content: row.description,
    created_at: row.created_at,
    createdAt: row.created_at,
  };
}

export async function getAllAnnouncements() {
  const rows = await dbAll('SELECT * FROM Announcements ORDER BY created_at DESC');
  return rows.map(formatAnnouncement);
}

export async function getAnnouncementsByCircle(circleId) {
  const rows = await dbAll(
    'SELECT * FROM Announcements WHERE circle_id = ? ORDER BY created_at DESC',
    [circleId]
  );
  return rows.map(formatAnnouncement);
}

export async function createAnnouncement({ circleId, authorId, title, description }) {
  const id = createId('ann');
  const createdAt = new Date().toISOString();
  await dbRun(
    `INSERT INTO Announcements (id, circle_id, author_id, title, description, created_at)
     VALUES (?, ?, ?, ?, ?, ?)`,
    [id, circleId, authorId || null, title, description, createdAt]
  );
  const row = await dbGet('SELECT * FROM Announcements WHERE id = ?', [id]);
  return formatAnnouncement(row);
}
