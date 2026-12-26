// Neon Postgres connection helper.
// Uses @neondatabase/serverless and parameterised queries.
// If DATABASE_URL is missing, only scenario routes fail — /health and /api/estimate still work.

import { neon } from '@neondatabase/serverless';

export function getSql() {
  const url = process.env.DATABASE_URL;
  if (!url) {
    const err = new Error('DATABASE_URL is not configured. Add it to .env.local or Vercel environment variables.');
    err.code = 'NO_DATABASE_URL';
    throw err;
  }
  return neon(url);
}

let tableReady = false;

// Ensure the scenarios table exists before querying it.
export async function ensureTable() {
  const sql = getSql();
  if (tableReady) return sql;

  await sql`
    CREATE TABLE IF NOT EXISTS scenarios (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      input JSONB NOT NULL,
      result JSONB NOT NULL
    )
  `;
  tableReady = true;
  return sql;
}
