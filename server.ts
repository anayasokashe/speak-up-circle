import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import backendApp from './backend/app.js';
import { initializeDatabase } from './backend/config/database.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PORT = Number(process.env.PORT) || 3000;

const distDir = path.resolve(__dirname, 'dist');
const distIndexHtml = path.join(distDir, 'index.html');
const isDevRunner =
  process.env.npm_lifecycle_event === 'dev' ||
  process.argv.some((arg) => arg.includes('tsx')) ||
  process.execArgv.some((arg) => arg.includes('tsx'));
const useProductionStatic =
  process.env.NODE_ENV === 'production' ||
  (!isDevRunner && fs.existsSync(distIndexHtml));

async function startServer() {
  await initializeDatabase();

  const app = express();
  app.use(backendApp);

  if (useProductionStatic) {
    app.use(express.static(distDir, { index: 'index.html' }));
    app.get('*', (req, res, next) => {
      if (req.path.startsWith('/api')) {
        return next();
      }
      if (
        req.path.startsWith('/assets/') ||
        /\.(js|mjs|css|map|png|jpg|jpeg|gif|webp|svg|ico|woff2?|ttf|json)$/i.test(
          req.path
        )
      ) {
        return res.status(404).send('Asset not found.');
      }
      if (fs.existsSync(distIndexHtml)) {
        return res.sendFile(distIndexHtml);
      }
      return res.status(404).send('Build output not found. Run npm run build first.');
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        allowedHosts: true,
        hmr: process.env.DISABLE_HMR === 'true' ? false : undefined,
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(
      `Speak Up Circle server (${useProductionStatic ? 'production' : 'development'}) listening on http://localhost:${PORT}`
    );
  });
}

startServer().catch((err) => {
  console.error('Failed to start Speak Up Circle server:', err);
  process.exit(1);
});
