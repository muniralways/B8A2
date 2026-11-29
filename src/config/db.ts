import { Pool, type PoolConfig } from 'pg';
import { env } from './env.js';

const url = new URL(env.DATABASE_URL);

const config: PoolConfig = {
  connectionTimeoutMillis: 10_000,
};

if (env.DATABASE_HOST_IP) {
  // A connectionString overrides a separate host option, so build the
  // connection from individual fields when pinning a reachable IP.
  config.host = env.DATABASE_HOST_IP;
  config.port = Number(url.port || 5432);
  config.user = decodeURIComponent(url.username);
  config.password = decodeURIComponent(url.password);
  config.database = decodeURIComponent(url.pathname.slice(1));
  config.ssl = { servername: url.hostname, rejectUnauthorized: true };
} else {
  config.connectionString = env.DATABASE_URL;
}

export const pool = new Pool(config);

pool.on('error', (error) => {
  console.error('Idle PostgreSQL client error:', error);
});
