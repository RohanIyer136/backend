import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { assertPg, migrate } from './db.js';

const app = express();
app.use(cors({ origin: process.env.CORS_ORIGIN || '*' }));
app.use(express.json());

// Health route
app.get('/health', (_req, res) =>
  res.json({ ok: true, env: process.env.NODE_ENV || 'development' })
);
// Stubs
app.use('/auth', (_req, res) => res.status(501).json({ error: 'Not implemented' }));
app.use('/tasks', (_req, res) => res.status(501).json({ error: 'Not implemented' }));

const port = process.env.PORT || 3000;

async function start() {
  try {
    await assertPg();   // check DB ready
    await migrate();    // create users + tasks tables
    app.listen(port, () => console.log(`API listening on :${port}`));
  } catch (err) {
    console.error('Startup failed:', err.message);
    process.exit(1);
  }
}

start();
