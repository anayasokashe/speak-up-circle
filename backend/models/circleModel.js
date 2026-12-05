import { all, get, run } from '../config/database.js';

export const circleModel = {
  async listAll(currentUserId = null) {
    const circles = await all(
      `SELECT
         c.*,
         (SELECT COUNT(*) FROM circle_followers cf WHERE cf.circle_id = c.id) AS followers_count,
         (SELECT COUNT(*) FROM circle_members cm WHERE cm.circle_id = c.id) AS members_count,
         (SELECT COUNT(*) FROM events e WHERE e.circle_id = c.id AND e.status = 'upcoming') AS upcoming_events_count
       FROM circles c
       ORDER BY c.id ASC`
    );

    const [memberRows, followerRows] = await Promise.all([
      all('SELECT user_id, circle_id FROM circle_members'),
      all('SELECT user_id, circle_id FROM circle_followers'),
    ]);

    return circles.map((c) => {
      const members = memberRows
        .filter((m) => m.circle_id === c.id)
        .map((m) => String(m.user_id));
      const followers = followerRows
        .filter((f) => f.circle_id === c.id)
        .map((f) => String(f.user_id));

      return {
        ...c,
        followers_count: Number(c.followers_count || 0),
        members_count: Number(c.members_count || 0),
        upcoming_events_count: Number(c.upcoming_events_count || 0),
        members,
        followers,
        is_member: currentUserId ? members.includes(String(currentUserId)) : false,
        is_following: currentUserId ? followers.includes(String(currentUserId)) : false,
      };
    });
  },

  async findById(circleId, currentUserId = null) {
    const circle = await get(
      `SELECT
         c.*,
         (SELECT COUNT(*) FROM circle_followers cf WHERE cf.circle_id = c.id) AS followers_count,
         (SELECT COUNT(*) FROM circle_members cm WHERE cm.circle_id = c.id) AS members_count
       FROM circles c
       WHERE c.id = ?`,
      [circleId]
    );
    if (!circle) {
      return null;
    }

    const [memberRows, followerRows, eventRows, announcementRows] = await Promise.all([
      all('SELECT user_id FROM circle_members WHERE circle_id = ?', [circleId]),
      all('SELECT user_id FROM circle_followers WHERE circle_id = ?', [circleId]),
      all(
        `SELECT
           e.*,
           (SELECT COUNT(*) FROM event_registrations er WHERE er.event_id = e.id) AS participants_count
         FROM events e
         WHERE e.circle_id = ?
         ORDER BY e.event_date ASC`,
        [circleId]
      ),
      all(
        `SELECT a.*, u.name AS author_name, u.username AS author_username
         FROM announcements a
         LEFT JOIN users u ON u.id = a.user_id
         WHERE a.circle_id = ?
         ORDER BY a.created_at DESC`,
        [circleId]
      ),
    ]);

    const members = memberRows.map((m) => String(m.user_id));
    const followers = followerRows.map((f) => String(f.user_id));

    return {
      ...circle,
      followers_count: Number(circle.followers_count || 0),
      members_count: Number(circle.members_count || 0),
      members,
      followers,
      is_member: currentUserId ? members.includes(String(currentUserId)) : false,
      is_following: currentUserId ? followers.includes(String(currentUserId)) : false,
      events: eventRows,
      announcements: announcementRows,
    };
  },

  async create({ circle_name, description, category, image = '' }) {
    const res = await run(
      `INSERT INTO circles (circle_name, description, category, image, status)
       VALUES (?, ?, ?, ?, 'active')`,
      [circle_name, description, category, image]
    );
    return this.findById(res.lastID);
  },

  async listForUser(userId) {
    const circles = await all(
      `SELECT DISTINCT
         c.*,
         (SELECT COUNT(*) FROM circle_followers cf WHERE cf.circle_id = c.id) AS followers_count,
         (SELECT COUNT(*) FROM circle_members cm WHERE cm.circle_id = c.id) AS members_count,
         EXISTS(SELECT 1 FROM circle_members cm2 WHERE cm2.circle_id = c.id AND cm2.user_id = ?) AS is_member,
         EXISTS(SELECT 1 FROM circle_followers cf2 WHERE cf2.circle_id = c.id AND cf2.user_id = ?) AS is_following
       FROM circles c
       WHERE EXISTS(SELECT 1 FROM circle_members cm3 WHERE cm3.circle_id = c.id AND cm3.user_id = ?)
          OR EXISTS(SELECT 1 FROM circle_followers cf3 WHERE cf3.circle_id = c.id AND cf3.user_id = ?)
       ORDER BY c.circle_name ASC`,
      [userId, userId, userId, userId]
    );
    return circles.map((c) => ({
      ...c,
      followers_count: Number(c.followers_count || 0),
      members_count: Number(c.members_count || 0),
      is_member: Boolean(c.is_member),
      is_following: Boolean(c.is_following),
    }));
  },
};
