import crypto from 'crypto';
import jwt from 'jsonwebtoken';
import { get } from '../config/database.js';

const runtimeFallbackSecret = crypto.randomBytes(32).toString('hex');

export function getJwtSecret() {
  const configured = process.env.JWT_SECRET?.trim();
  return configured && configured.length > 0 ? configured : runtimeFallbackSecret;
}

export function signAuthToken(user) {
  return jwt.sign(
    {
      sub: user.id,
      email: user.email,
      username: user.username,
    },
    getJwtSecret(),
    { expiresIn: '7d' }
  );
}

function extractBearerToken(req) {
  const header = req.headers.authorization || '';
  if (!header.startsWith('Bearer ')) {
    return null;
  }
  const token = header.slice(7).trim();
  return token.length > 0 ? token : null;
}

export async function requireAuth(req, res, next) {
  try {
    const token = extractBearerToken(req);
    if (!token) {
      return res.status(401).json({ message: 'Authentication token is required.' });
    }

    const payload = jwt.verify(token, getJwtSecret());
    const userId = Number(payload?.sub);
    if (!Number.isInteger(userId) || userId <= 0) {
      return res.status(401).json({ message: 'Invalid authentication token.' });
    }

    const user = await get(
      `SELECT id, name, email, username, bio, location, avatar_url, created_at
       FROM users WHERE id = ?`,
      [userId]
    );

    if (!user) {
      return res.status(401).json({ message: 'User account no longer exists.' });
    }

    req.user = user;
    return next();
  } catch {
    return res.status(401).json({ message: 'Invalid or expired authentication token.' });
  }
}

export async function optionalAuth(req, _res, next) {
  try {
    const token = extractBearerToken(req);
    if (!token) {
      req.user = null;
      return next();
    }

    const payload = jwt.verify(token, getJwtSecret());
    const userId = Number(payload?.sub);
    if (!Number.isInteger(userId) || userId <= 0) {
      req.user = null;
      return next();
    }

    const user = await get(
      `SELECT id, name, email, username, bio, location, avatar_url, created_at
       FROM users WHERE id = ?`,
      [userId]
    );
    req.user = user || null;
    return next();
  } catch {
    req.user = null;
    return next();
  }
}
