import 'dotenv/config';
import app from './app.js';
import { initializeDatabase } from './config/database.js';

const PORT = Number(process.env.PORT) || 5000;

app.get('/', (_req, res) => {
  res.status(200).json({
    name: 'Speak Up Circle API',
    status: 'running',
    health: '/api/health',
  });
});

async function startStandaloneServer() {
  await initializeDatabase();
  app.listen(PORT, () => {
    console.log(`Speak Up Circle backend running on http://localhost:${PORT}`);
  });
}

startStandaloneServer().catch((err) => {
  console.error('Failed to start backend server:', err);
  process.exit(1);
});
