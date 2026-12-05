import { get, run } from '../config/database.js';
import { circleModel } from '../models/circleModel.js';

function parseId(rawId) {
  const num = Number(rawId);
  return Number.isInteger(num) && num > 0 ? num : null;
}

export const circleController = {
  async getAllCircles(req, res, next) {
    try {
      const circles = await circleModel.listAll(req.user?.id || null);
      return res.status(200).json({ circles });
    } catch (error) {
      return next(error);
    }
  },

  async getCircleById(req, res, next) {
    try {
      const circleId = parseId(req.params.id);
      if (!circleId) {
        return res.status(400).json({ message: 'Invalid circle ID.' });
      }

      const circle = await circleModel.findById(circleId, req.user?.id || null);
      if (!circle) {
        return res.status(404).json({ message: 'Circle not found.' });
      }
      return res.status(200).json({ circle });
    } catch (error) {
      return next(error);
    }
  },

  async createCircle(req, res, next) {
    try {
      const circle_name = String(req.body?.circle_name || '').trim();
      const description = String(req.body?.description || '').trim();
      const category = String(req.body?.category || '').trim();
      const image = String(req.body?.image || 'cpu').trim();

      if (!circle_name || !description || !category) {
        return res.status(400).json({
          message: 'circle_name, description, and category are required.',
        });
      }

      const existing = await get(
        'SELECT id FROM circles WHERE LOWER(circle_name) = ?',
        [circle_name.toLowerCase()]
      );
      if (existing) {
        return res.status(409).json({ message: 'A circle with that name already exists.' });
      }

      const circle = await circleModel.create({
        circle_name,
        description,
        category,
        image,
      });
      return res.status(201).json({ circle });
    } catch (error) {
      return next(error);
    }
  },

  async followCircle(req, res, next) {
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

      const existing = await get(
        'SELECT id FROM circle_followers WHERE user_id = ? AND circle_id = ?',
        [req.user.id, circleId]
      );
      if (existing) {
        return res.status(409).json({ message: 'You are already following this circle.' });
      }

      await run(
        'INSERT INTO circle_followers (user_id, circle_id) VALUES (?, ?)',
        [req.user.id, circleId]
      );

      await run(
        'INSERT INTO notifications (user_id, title, message) VALUES (?, ?, ?)',
        [
          req.user.id,
          `Following ${circle.circle_name}`,
          `You are now following updates from ${circle.circle_name}.`,
        ]
      );

      const updated = await circleModel.findById(circleId, req.user.id);
      return res.status(201).json({ circle: updated });
    } catch (error) {
      return next(error);
    }
  },

  async unfollowCircle(req, res, next) {
    try {
      const circleId = parseId(req.params.id);
      if (!circleId) {
        return res.status(400).json({ message: 'Invalid circle ID.' });
      }

      const circle = await get('SELECT id FROM circles WHERE id = ?', [circleId]);
      if (!circle) {
        return res.status(404).json({ message: 'Circle not found.' });
      }

      await run(
        'DELETE FROM circle_followers WHERE user_id = ? AND circle_id = ?',
        [req.user.id, circleId]
      );

      const updated = await circleModel.findById(circleId, req.user.id);
      return res.status(200).json({ circle: updated });
    } catch (error) {
      return next(error);
    }
  },

  async joinCircle(req, res, next) {
    try {
      const circleId = parseId(req.params.id);
      if (!circleId) {
        return res.status(400).json({ message: 'Invalid circle ID.' });
      }

      const circle = await get('SELECT id, circle_name, category FROM circles WHERE id = ?', [
        circleId,
      ]);
      if (!circle) {
        return res.status(404).json({ message: 'Circle not found.' });
      }

      const existing = await get(
        'SELECT id FROM circle_members WHERE user_id = ? AND circle_id = ?',
        [req.user.id, circleId]
      );
      if (existing) {
        return res.status(409).json({ message: 'You are already a member of this circle.' });
      }

      await run(
        'INSERT INTO circle_members (user_id, circle_id) VALUES (?, ?)',
        [req.user.id, circleId]
      );

      await run(
        'INSERT INTO notifications (user_id, title, message) VALUES (?, ?, ?)',
        [
          req.user.id,
          `Joined ${circle.circle_name}`,
          `You are now a member of ${circle.circle_name} (${circle.category}).`,
        ]
      );

      const updated = await circleModel.findById(circleId, req.user.id);
      return res.status(201).json({ circle: updated });
    } catch (error) {
      return next(error);
    }
  },

  async leaveCircle(req, res, next) {
    try {
      const circleId = parseId(req.params.id);
      if (!circleId) {
        return res.status(400).json({ message: 'Invalid circle ID.' });
      }

      const circle = await get('SELECT id FROM circles WHERE id = ?', [circleId]);
      if (!circle) {
        return res.status(404).json({ message: 'Circle not found.' });
      }

      await run(
        'DELETE FROM circle_members WHERE user_id = ? AND circle_id = ?',
        [req.user.id, circleId]
      );

      const updated = await circleModel.findById(circleId, req.user.id);
      return res.status(200).json({ circle: updated });
    } catch (error) {
      return next(error);
    }
  },
};
