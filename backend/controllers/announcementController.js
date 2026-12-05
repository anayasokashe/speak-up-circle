import { all, get, run } from '../config/database.js';

function parseId(rawId) {
  const num = Number(rawId);
  return Number.isInteger(num) && num > 0 ? num : null;
}

export const announcementController = {
  async getAllAnnouncements(_req, res, next) {
    try {
      const announcements = await all(
        `SELECT a.*, c.circle_name, c.category AS circle_category, u.name AS author_name, u.username AS author_username
         FROM announcements a
         JOIN circles c ON c.id = a.circle_id
         LEFT JOIN users u ON u.id = a.user_id
         ORDER BY a.created_at DESC`
      );
      return res.status(200).json({ announcements });
    } catch (error) {
      return next(error);
    }
  },

  async getCircleAnnouncements(req, res, next) {
    try {
      const circleId = parseId(req.params.id);
      if (!circleId) {
        return res.status(400).json({ message: 'Invalid circle ID.' });
      }

      const circle = await get('SELECT id FROM circles WHERE id = ?', [circleId]);
      if (!circle) {
        return res.status(404).json({ message: 'Circle not found.' });
      }

      const announcements = await all(
        `SELECT a.*, c.circle_name, c.category AS circle_category, u.name AS author_name, u.username AS author_username
         FROM announcements a
         JOIN circles c ON c.id = a.circle_id
         LEFT JOIN users u ON u.id = a.user_id
         WHERE a.circle_id = ?
         ORDER BY a.created_at DESC`,
        [circleId]
      );
      return res.status(200).json({ announcements });
    } catch (error) {
      return next(error);
    }
  },

  async createCircleAnnouncement(req, res, next) {
    try {
      const circleId = parseId(req.params.id);
      if (!circleId) {
        return res.status(400).json({ message: 'Invalid circle ID.' });
      }

      const circle = await get('SELECT id, circle_name FROM circles WHERE id = ?', [
        circleId,
      ]);
      if (!circle) {
        return res.status(404).json({ message: 'Circle not found.' });
      }

      const title = String(req.body?.title || '').trim();
      const description = String(
        req.body?.description || req.body?.content || ''
      ).trim();

      if (!title || !description) {
        return res
          .status(400)
          .json({ message: 'Announcement title and description are required.' });
      }

      const result = await run(
        `INSERT INTO announcements (circle_id, user_id, title, description)
         VALUES (?, ?, ?, ?)`,
        [circleId, req.user.id, title, description]
      );

      const created = await get(
        `SELECT a.*, c.circle_name, c.category AS circle_category, u.name AS author_name, u.username AS author_username
         FROM announcements a
         JOIN circles c ON c.id = a.circle_id
         LEFT JOIN users u ON u.id = a.user_id
         WHERE a.id = ?`,
        [result.lastID]
      );

      return res.status(201).json({ announcement: created });
    } catch (error) {
      return next(error);
    }
  },
};
