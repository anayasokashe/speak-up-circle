import { all, get, run } from '../config/database.js';

export const userModel = {
  async findByEmailOrUsername(identifier) {
    const clean = identifier.trim().toLowerCase().replace(/^@/, '');
    return get(
      `SELECT * FROM users WHERE LOWER(email) = ? OR LOWER(username) = ?`,
      [clean, clean]
    );
  },

  async findPublicById(userId) {
    const user = await get(
      `SELECT id, name, username, bio, location, avatar_url, created_at
       FROM users WHERE id = ?`,
      [userId]
    );
    if (!user) {
      return null;
    }

    const [followers, following] = await Promise.all([
      all('SELECT follower_id FROM user_follows WHERE following_id = ?', [userId]),
      all('SELECT following_id FROM user_follows WHERE follower_id = ?', [userId]),
    ]);

    return {
      ...user,
      email: '',
      followers: followers.map((r) => String(r.follower_id)),
      following: following.map((r) => String(r.following_id)),
    };
  },

  async findPrivateById(userId) {
    const user = await get(
      `SELECT id, name, email, username, bio, location, avatar_url, created_at
       FROM users WHERE id = ?`,
      [userId]
    );
    if (!user) {
      return null;
    }

    const [followers, following] = await Promise.all([
      all('SELECT follower_id FROM user_follows WHERE following_id = ?', [userId]),
      all('SELECT following_id FROM user_follows WHERE follower_id = ?', [userId]),
    ]);

    return {
      ...user,
      followers: followers.map((r) => String(r.follower_id)),
      following: following.map((r) => String(r.following_id)),
    };
  },

  async listAllPublic() {
    const users = await all(
      `SELECT id, name, username, bio, location, avatar_url, created_at
       FROM users ORDER BY created_at DESC`
    );
    const followRows = await all('SELECT follower_id, following_id FROM user_follows');

    return users.map((u) => ({
      ...u,
      email: '',
      followers: followRows
        .filter((f) => f.following_id === u.id)
        .map((f) => String(f.follower_id)),
      following: followRows
        .filter((f) => f.follower_id === u.id)
        .map((f) => String(f.following_id)),
    }));
  },

  async createUser({ name, email, username, passwordHash, bio = '', location = '' }) {
    const res = await run(
      `INSERT INTO users (name, email, password, username, bio, location)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [name, email, passwordHash, username, bio, location]
    );
    return this.findPrivateById(res.lastID);
  },

  async updateProfile(userId, { name, bio, location, avatar_url }) {
    await run(
      `UPDATE users
       SET name = ?, bio = ?, location = ?, avatar_url = ?
       WHERE id = ?`,
      [name, bio, location, avatar_url || '', userId]
    );
    return this.findPrivateById(userId);
  },
};
