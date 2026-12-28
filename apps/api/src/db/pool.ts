import { Pool } from 'pg';
import { ENV } from '../config.js';

let pool: Pool | null = null;

/** Returns a lazy singleton PostgreSQL pool when DATABASE_URL is configured. */
export function getDbPool(): Pool | null {
  if (!ENV.databaseUrl) return null;
  if (!pool) {
    pool = new Pool({
      connectionString: ENV.databaseUrl,
      max: Number(process.env.PG_POOL_MAX || 10),
      idleTimeoutMillis: 30_000,
      connectionTimeoutMillis: 5_000,
      ssl: ENV.nodeEnv === 'production' ? { rejectUnauthorized: true } : undefined,
    });
  }
  return pool;
}

/** Verifies PostgreSQL readiness via parameterized SELECT 1. */
export async function checkDbHealth(): Promise<{ ok: boolean; mode: 'postgres' | 'mock_memory'; latencyMs?: number; error?: string }> {
  const p = getDbPool();
  if (!p) return { ok: true, mode: 'mock_memory' };
  const t0 = performance.now();
  try {
    await p.query('SELECT $1::int AS ok', [1]);
    return { ok: true, mode: 'postgres', latencyMs: Number((performance.now() - t0).toFixed(2)) };
  } catch (err) {
    return { ok: false, mode: 'postgres', error: (err as Error).message };
  }
}

export async function closeDbPool(): Promise<void> {
  if (pool) {
    await pool.end();
    pool = null;
  }
}
