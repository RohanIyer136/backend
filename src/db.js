import pkg from 'pg';
const { Pool } = pkg;

export const pg = new Pool({
  host: process.env.PGHOST,
  port: Number(process.env.PGPORT || 5432),
  user: process.env.PGUSER,
  password: process.env.PGPASSWORD,
  database: process.env.PGDATABASE,
});

export async function assertPg(retries = 10, delayMs = 500) {
  for (let i = 1; i <= retries; i++) {
    try {
      const { rows } = await pg.query('SELECT 1 as ok');
      if (rows?.[0]?.ok) return;
    } catch (e) {
      if (i === retries) throw e;
    }
    await new Promise(r => setTimeout(r, delayMs));
  }
}


export async function migrate() {
  await pg.query(`
    CREATE TABLE IF NOT EXISTS users (
      id SERIAL PRIMARY KEY,
      email TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      created_at TIMESTAMP DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS tasks (
      id SERIAL PRIMARY KEY,
      user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
      title TEXT NOT NULL,
      completed BOOLEAN DEFAULT FALSE,
      created_at TIMESTAMP DEFAULT NOW(),
      updated_at TIMESTAMP DEFAULT NOW()
    );
  `);
  console.log("Database migrated");
}
