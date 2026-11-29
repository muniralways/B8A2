import 'dotenv/config';
import { app } from './app.js';
import { pool } from './config/db.js';
import { env } from './config/env.js';
import { initDb } from './config/initDb.js';

async function startServer(): Promise<void> {
  await initDb();
  console.log('Database connected successfully');

  const server = app.listen(env.PORT, () => {
    console.log(`EventHive API listening on port ${env.PORT}`);
  });

  let stopping = false;
  
  function shutdown(): void {
    if (stopping) return;
    stopping = true;

    server.close(async (error) => {
      try {
        await pool.end();
        if (error) throw error;
      } catch (shutdownError) {
        console.error('Graceful shutdown failed:', shutdownError);
        process.exitCode = 1;
      }
    });
  }

  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}

startServer().catch(async (error) => {
  console.error('Failed to start server:', error);
  await pool.end().catch(() => {});
  process.exitCode = 1;
});
