import { get, run } from '../config/database.js';
import { eventModel } from '../models/eventModel.js';

function parseId(rawId) {
  const num = Number(rawId);
  return Number.isInteger(num) && num > 0 ? num : null;
}

export const eventController = {
  async getAllEvents(req, res, next) {
    try {
      const events = await eventModel.listAll({
        currentUserId: req.user?.id || null,
      });
      return res.status(200).json({ events });
    } catch (error) {
      return next(error);
    }
  },

  async getUpcomingEvents(req, res, next) {
    try {
      const events = await eventModel.listAll({
        status: 'upcoming',
        currentUserId: req.user?.id || null,
      });
      return res.status(200).json({ events });
    } catch (error) {
      return next(error);
    }
  },

  async getEventById(req, res, next) {
    try {
      const eventId = parseId(req.params.id);
      if (!eventId) {
        return res.status(400).json({ message: 'Invalid event ID.' });
      }

      const event = await eventModel.findById(eventId, req.user?.id || null);
      if (!event) {
        return res.status(404).json({ message: 'Event not found.' });
      }
      return res.status(200).json({ event });
    } catch (error) {
      return next(error);
    }
  },

  async registerForEvent(req, res, next) {
    try {
      const eventId = parseId(req.params.id);
      if (!eventId) {
        return res.status(400).json({ message: 'Invalid event ID.' });
      }

      const ev = await get(
        'SELECT id, event_title, location, status FROM events WHERE id = ?',
        [eventId]
      );
      if (!ev) {
        return res.status(404).json({ message: 'Event not found.' });
      }
      if (ev.status === 'past') {
        return res.status(400).json({ message: 'Cannot register for a past event.' });
      }

      const existing = await get(
        'SELECT id FROM event_registrations WHERE user_id = ? AND event_id = ?',
        [req.user.id, eventId]
      );
      if (existing) {
        return res
          .status(409)
          .json({ message: 'You are already registered for this event.' });
      }

      await run(
        'INSERT INTO event_registrations (user_id, event_id) VALUES (?, ?)',
        [req.user.id, eventId]
      );

      await run(
        'INSERT INTO notifications (user_id, title, message) VALUES (?, ?, ?)',
        [
          req.user.id,
          `Registered for ${ev.event_title}`,
          `Location: ${ev.location}`,
        ]
      );

      const updated = await eventModel.findById(eventId, req.user.id);
      return res.status(201).json({ event: updated });
    } catch (error) {
      return next(error);
    }
  },

  async cancelEventRegistration(req, res, next) {
    try {
      const eventId = parseId(req.params.id);
      if (!eventId) {
        return res.status(400).json({ message: 'Invalid event ID.' });
      }

      const ev = await get('SELECT id FROM events WHERE id = ?', [eventId]);
      if (!ev) {
        return res.status(404).json({ message: 'Event not found.' });
      }

      await run(
        'DELETE FROM event_registrations WHERE user_id = ? AND event_id = ?',
        [req.user.id, eventId]
      );

      const updated = await eventModel.findById(eventId, req.user.id);
      return res.status(200).json({ event: updated });
    } catch (error) {
      return next(error);
    }
  },
};
