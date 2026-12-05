import { get, run } from '../config/database.js';
import { circleModel } from '../models/circleModel.js';
import { eventModel } from '../models/eventModel.js';
import { userModel } from '../models/userModel.js';

function parseId(rawId) {
  const num = Number(rawId);
  return Number.isInteger(num) && num > 0 ? num : null;
}

export const userController = {
  async getMyCircles(req, res, next) {
    try {
      const circles = await circleModel.listForUser(req.user.id);
      return res.status(200).json({ circles });
    } catch (error) {
      return next(error);
    }
  },

  async getMyEvents(req, res, next) {
    try {
      const events = await eventModel.listForUser(req.user.id);
      return res.status(200).json({ events });
    } catch (error) {
      return next(error);
    }
  },

  async updateMyProfile(req, res, next) {
    try {
      const name = String(req.body?.name || '').trim();
      const bio = String(req.body?.bio || '').trim();
      const location = String(req.body?.location || '').trim();
      const avatar_url = String(
        req.body?.avatar_url ?? req.body?.avatarUrl ?? req.user.avatar_url ?? ''
      ).trim();

      if (!name) {
        return res.status(400).json({ message: 'Display name is required.' });
      }

      if (
        avatar_url &&
        !avatar_url.startsWith('data:image/') &&
        !avatar_url.startsWith('https://') &&
        !avatar_url.startsWith('http://')
      ) {
        return res.status(400).json({ message: 'Invalid avatar URL format.' });
      }

      const updated = await userModel.updateProfile(req.user.id, {
        name,
        bio,
        location,
        avatar_url,
      });

      return res.status(200).json({ user: updated });
    } catch (error) {
      return next(error);
    }
  },

  async listRegisteredUsers(_req, res, next) {
    try {
      const users = await userModel.listAllPublic();
      return res.status(200).json({ users });
    } catch (error) {
      return next(error);
    }
  },

  async getUserById(req, res, next) {
    try {
      const userId = parseId(req.params.id);
      if (!userId) {
        return res.status(400).json({ message: 'Invalid user ID.' });
      }
      const user = await userModel.findPublicById(userId);
      if (!user) {
        return res.status(404).json({ message: 'User not found.' });
      }
      return res.status(200).json({ user });
    } catch (error) {
      return next(error);
    }
  },

  async toggleFollowUser(req, res, next) {
    try {
      const targetId = parseId(req.params.id);
      if (!targetId) {
        return res.status(400).json({ message: 'Invalid user ID.' });
      }
      if (targetId === req.user.id) {
        return res.status(400).json({ message: 'You cannot follow yourself.' });
      }

      const targetUser = await get('SELECT id, name FROM users WHERE id = ?', [targetId]);
      if (!targetUser) {
        return res.status(404).json({ message: 'User not found.' });
      }

      const existing = await get(
        'SELECT id FROM user_follows WHERE follower_id = ? AND following_id = ?',
        [req.user.id, targetId]
      );

      if (existing) {
        await run('DELETE FROM user_follows WHERE id = ?', [existing.id]);
      } else {
        await run(
          'INSERT INTO user_follows (follower_id, following_id) VALUES (?, ?)',
          [req.user.id, targetId]
        );
        await run(
          'INSERT INTO notifications (user_id, title, message) VALUES (?, ?, ?)',
          [
            targetId,
            'New follower',
            `${req.user.name} (@${req.user.username}) started following you.`,
          ]
        );
      }

      const users = await userModel.listAllPublic();
      return res.status(200).json({ users });
    } catch (error) {
      return next(error);
    }
  },
};
