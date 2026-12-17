import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import pool from '../config/db.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const MIGRATIONS_DIR = path.join(__dirname, 'migrations');
const isFresh = process.argv.includes('--fresh');

async function migrate() {
  const client = await pool.connect();

  try {
    if (isFresh) {
      if (process.env.NODE_ENV === 'production') {
        throw new Error('--fresh is not allowed in production');
      }
      await client.query('DROP SCHEMA public CASCADE; CREATE SCHEMA public;');
      console.info('🧹 Database wiped');
    }

    await client.query(`
      CREATE TABLE IF NOT EXISTS schema_migrations (
        name   VARCHAR(255) PRIMARY KEY,
        run_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      )
    `);

    const { rows } = await client.query('SELECT name FROM schema_migrations');
    const applied = new Set(rows.map((row) => row.name));

    const files = (await fs.readdir(MIGRATIONS_DIR))
      .filter((file) => file.endsWith('.sql'))
      .sort();

    let appliedCount = 0;

    for (const file of files) {
      if (applied.has(file)) continue;

      const sql = await fs.readFile(path.join(MIGRATIONS_DIR, file), 'utf8');

      try {
        await client.query('BEGIN');
        await client.query(sql);
        await client.query('INSERT INTO schema_migrations (name) VALUES ($1)', [file]);
        await client.query('COMMIT');
        console.info(`✅ ${file}`);
        appliedCount += 1;
      } catch (error) {
        await client.query('ROLLBACK');
        throw new Error(`${file} failed: ${error.message}`);
      }
    }

    console.info(appliedCount ? `Done: ${appliedCount} migration(s) applied` : 'Nothing to migrate');
  } finally {
    client.release();
    await pool.end();
  }
}

migrate().catch((error) => {
  console.error('❌ Migration error:', error.message);
  process.exitCode = 1;
});