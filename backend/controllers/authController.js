import bcrypt from 'bcryptjs';
import { get } from '../config/database.js';
import { signAuthToken } from '../middleware/authMiddleware.js';
import { userModel } from '../models/userModel.js';

export const authController = {
  async register(req, res, next) {
    try {
      const name = String(req.body?.name || '').trim();
      const rawUsername = String(req.body?.username || '').trim().toLowerCase().replace(/^@/, '');
      const email = String(req.body?.email || '').trim().toLowerCase();
      const password = String(req.body?.password || '');
      const bio = String(req.body?.bio || '').trim();
      const location = String(req.body?.location || '').trim();

      if (!name || !rawUsername || !email || !password) {
        return res
          .status(400)
          .json({ message: 'Name, username, email, and password are required.' });
      }

      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        return res.status(400).json({ message: 'Please enter a valid email address.' });
      }

      if (!/^[a-z0-9_]{3,24}$/.test(rawUsername)) {
        return res.status(400).json({
          message:
            'Username must be 3–24 characters using letters, numbers, or underscores.',
        });
      }

      if (password.length < 6) {
        return res
          .status(400)
          .json({ message: 'Password must be at least 6 characters long.' });
      }

      const existingEmail = await get('SELECT id FROM users WHERE LOWER(email) = ?', [email]);
      if (existingEmail) {
        return res.status(409).json({ message: 'An account with this email already exists.' });
      }

      const existingUsername = await get(
        'SELECT id FROM users WHERE LOWER(username) = ?',
        [rawUsername]
      );
      if (existingUsername) {
        return res.status(409).json({ message: 'That username is already taken.' });
      }

      const passwordHash = await bcrypt.hash(password, 10);
      const user = await userModel.createUser({
        name,
        email,
        username: rawUsername,
        passwordHash,
        bio,
        location,
      });

      const token = signAuthToken(user);
      return res.status(201).json({ token, user });
    } catch (error) {
      return next(error);
    }
  },

  async login(req, res, next) {
    try {
      const identifier = String(
        req.body?.emailOrUsername || req.body?.email || req.body?.username || ''
      ).trim();
      const password = String(req.body?.password || '');

      if (!identifier || !password) {
        return res
          .status(400)
          .json({ message: 'Email/username and password are required.' });
      }

      const matched = await userModel.findByEmailOrUsername(identifier);
      if (!matched) {
        return res.status(401).json({ message: 'Invalid credentials.' });
      }

      const isMatch = await bcrypt.compare(password, matched.password);
      if (!isMatch) {
        return res.status(401).json({ message: 'Invalid credentials.' });
      }

      const privateUser = await userModel.findPrivateById(matched.id);
      const token = signAuthToken(privateUser);
      return res.status(200).json({ token, user: privateUser });
    } catch (error) {
      return next(error);
    }
  },

  async getMe(req, res, next) {
    try {
      const user = await userModel.findPrivateById(req.user.id);
      if (!user) {
        return res.status(404).json({ message: 'User not found.' });
      }
      return res.status(200).json({ user });
    } catch (error) {
      return next(error);
    }
  },
};
