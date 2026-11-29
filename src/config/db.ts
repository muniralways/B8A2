import { Pool } from 'pg';
import { env } from './env.js';

const url = new URL(env.DATABASE_URL);

export const pool = new Pool({
  connectionString: env.DATABASE_URL,
  connectionTimeoutMillis: 10_000,
  // Some networks cannot reach every IP behind the Neon hostname.
  // Set DATABASE_HOST_IP locally to pin a reachable IP; leave it unset on the host.
  ...(env.DATABASE_HOST_IP && {
    host: env.DATABASE_HOST_IP,
    ssl: { servername: url.hostname, rejectUnauthorized: true },
  }),
});

pool.on('error', (error) => {
  console.error('Idle PostgreSQL client error:', error);
});
