import { Pool } from 'pg';
import { env } from './env.js';

export const pool = new Pool({
  connectionString: env.DATABASE_URL,
  connectionTimeoutMillis: 10_000,
});

pool.on('error', (error) => {
  console.error('Idle PostgreSQL client error:', error);
});
