import cors from 'cors';
import express from 'express';
import announcementRoutes from './routes/announcementRoutes.js';
import authRoutes from './routes/authRoutes.js';
import chatRoutes from './routes/chatRoutes.js';
import circleRoutes from './routes/circleRoutes.js';
import eventRoutes from './routes/eventRoutes.js';
import notificationRoutes from './routes/notificationRoutes.js';
import postRoutes from './routes/postRoutes.js';
import userRoutes from './routes/userRoutes.js';

function getAllowedOrigins() {
  const configured = (process.env.CORS_ORIGIN || '')
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);

  const defaults = [
    'http://localhost:3000',
    'http://127.0.0.1:3000',
    'http://localhost:5173',
    'http://127.0.0.1:5173',
  ];

  if (process.env.APP_URL) {
    defaults.push(process.env.APP_URL.trim().replace(/\/+$/, ''));
  }

  return new Set([...defaults, ...configured]);
}

export function createBackendApp() {
  const app = express();
  const allowedOrigins = getAllowedOrigins();

  app.use(
    cors((req, callback) => {
      const origin = req.header('Origin');
      if (!origin) {
        callback(null, { origin: true });
        return;
      }

      const normalized = origin.replace(/\/+$/, '');
      if (allowedOrigins.has(normalized)) {
        callback(null, {
          origin: true,
          methods: ['GET', 'POST', 'PATCH', 'PUT', 'DELETE', 'OPTIONS'],
          allowedHeaders: ['Content-Type', 'Authorization'],
        });
        return;
      }

      const requestHost = (
        req.header('x-forwarded-host') ||
        req.header('host') ||
        ''
      )
        .split(',')[0]
        .trim()
        .toLowerCase();

      try {
        const originUrl = new URL(normalized);
        if (requestHost && originUrl.host.toLowerCase() === requestHost) {
          callback(null, {
            origin: true,
            methods: ['GET', 'POST', 'PATCH', 'PUT', 'DELETE', 'OPTIONS'],
            allowedHeaders: ['Content-Type', 'Authorization'],
          });
          return;
        }
      } catch {
        // Ignore malformed Origin header
      }

      if (
        normalized.endsWith('.run.app') ||
        normalized.endsWith('.googleusercontent.com')
      ) {
        callback(null, {
          origin: true,
          methods: ['GET', 'POST', 'PATCH', 'PUT', 'DELETE', 'OPTIONS'],
          allowedHeaders: ['Content-Type', 'Authorization'],
        });
        return;
      }

      callback(new Error('Origin not allowed by CORS policy.'));
    })
  );

  app.use(express.json({ limit: '6mb' }));
  app.use(express.urlencoded({ extended: true }));

  app.get('/api/health', (_req, res) => {
    res.status(200).json({ status: 'ok', service: 'speak-up-circle-api' });
  });

  app.use('/api/auth', authRoutes);
  app.use('/api/circles', circleRoutes);
  app.use('/api/events', eventRoutes);
  app.use('/api/announcements', announcementRoutes);
  app.use('/api/notifications', notificationRoutes);
  app.use('/api/users', userRoutes);
  app.use('/api/posts', postRoutes);
  app.use('/api/messages', chatRoutes);

  app.use('/api', (_req, res) => {
    res.status(404).json({ message: 'API endpoint not found.' });
  });

  app.use((err, _req, res, _next) => {
    if (err?.message === 'Origin not allowed by CORS policy.') {
      return res.status(403).json({ message: err.message });
    }
    if (err?.type === 'entity.parse.failed') {
      return res.status(400).json({ message: 'Invalid JSON request payload.' });
    }
    const status = Number(err?.status) || 500;
    const message =
      status >= 500
        ? 'An unexpected server error occurred.'
        : err?.message || 'Request failed.';
    if (status >= 500) {
      console.error('[API Error]', err);
    }
    return res.status(status).json({ message });
  });

  return app;
}

const app = createBackendApp();
export default app;
