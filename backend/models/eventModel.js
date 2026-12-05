import { all, get } from '../config/database.js';

export const eventModel = {
  async listAll({ status = null, currentUserId = null } = {}) {
    const query = status
      ? `SELECT
           e.*,
           c.circle_name,
           c.category AS circle_category,
           c.image AS circle_image,
           (SELECT COUNT(*) FROM event_registrations er WHERE er.event_id = e.id) AS participants_count
         FROM events e
         JOIN circles c ON c.id = e.circle_id
         WHERE e.status = ?
         ORDER BY e.event_date ASC`
      : `SELECT
           e.*,
           c.circle_name,
           c.category AS circle_category,
           c.image AS circle_image,
           (SELECT COUNT(*) FROM event_registrations er WHERE er.event_id = e.id) AS participants_count
         FROM events e
         JOIN circles c ON c.id = e.circle_id
         ORDER BY e.event_date ASC`;

    const events = status ? await all(query, [status]) : await all(query);
    const registrations = await all('SELECT user_id, event_id FROM event_registrations');

    return events.map((ev) => {
      const participants = registrations
        .filter((r) => r.event_id === ev.id)
        .map((r) => String(r.user_id));

      return {
        ...ev,
        participants_count: Number(ev.participants_count || 0),
        participants,
        is_registered: currentUserId
          ? participants.includes(String(currentUserId))
          : false,
      };
    });
  },

  async findById(eventId, currentUserId = null) {
    const ev = await get(
      `SELECT
         e.*,
         c.circle_name,
         c.category AS circle_category,
         c.image AS circle_image,
         (SELECT COUNT(*) FROM event_registrations er WHERE er.event_id = e.id) AS participants_count
       FROM events e
       JOIN circles c ON c.id = e.circle_id
       WHERE e.id = ?`,
      [eventId]
    );
    if (!ev) {
      return null;
    }

    const regRows = await all(
      'SELECT user_id FROM event_registrations WHERE event_id = ?',
      [eventId]
    );
    const participants = regRows.map((r) => String(r.user_id));

    return {
      ...ev,
      participants_count: Number(ev.participants_count || 0),
      participants,
      is_registered: currentUserId
        ? participants.includes(String(currentUserId))
        : false,
    };
  },

  async listForUser(userId) {
    const events = await all(
      `SELECT
         e.*,
         c.circle_name,
         c.category AS circle_category,
         c.image AS circle_image,
         er.registered_at,
         (SELECT COUNT(*) FROM event_registrations er2 WHERE er2.event_id = e.id) AS participants_count
       FROM event_registrations er
       JOIN events e ON e.id = er.event_id
       JOIN circles c ON c.id = e.circle_id
       WHERE er.user_id = ?
       ORDER BY e.event_date ASC`,
      [userId]
    );
    return events.map((ev) => ({
      ...ev,
      participants_count: Number(ev.participants_count || 0),
      is_registered: true,
    }));
  },
};
