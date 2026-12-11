import 'dotenv/config';
import dns from 'dns';
dns.setServers(['1.1.1.1', '8.8.8.8']);

import express from 'express';
import cors from 'cors';
import { connectDb } from './config/db.js';
import authRoutes from './routes/authRoutes.js';
import caseRoutes from './routes/caseRoutes.js';
import progressRoutes from './routes/progressRoutes.js';
import leaderboardRoutes from './routes/leaderboardRoutes.js';

const app = express();
app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:5173' }));
app.use(express.json({ limit: '1mb' }));

// Ensure database connects before handling requests (important for Vercel serverless)
app.use(async (req, res, next) => {
  try {
    await connectDb();
    next();
  } catch (error) {
    console.error('Database connection error:', error);
    res.status(500).json({ message: 'Database connection failed.' });
  }
});

app.get('/api/health', (req, res) => res.json({ status: 'ok', service: 'mystery-maze-api' }));
app.use('/api/auth', authRoutes);
app.use('/api/cases', caseRoutes);
app.use('/api/progress', progressRoutes);
app.use('/api/leaderboard', leaderboardRoutes);

app.use((error, req, res, next) => {
  console.error(error);
  res.status(error.status || 500).json({ message: error.message || 'An unexpected server error occurred.' });
});

// Only start the local server when NOT running on Vercel
if (process.env.NODE_ENV !== 'production') {
  const port = process.env.PORT || 5000;
  connectDb()
    .then(() => app.listen(port, () => console.log(`API listening on port ${port}`)))
    .catch((error) => {
      console.error(`Unable to start server: ${error.message}`);
      process.exit(1);
    });
}

export default app;
