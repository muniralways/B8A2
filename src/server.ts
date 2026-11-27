import 'dotenv/config';
import { app } from './app.js';
import { pool } from './config/db.js';
import { env } from './config/env.js';
import { initDb } from './config/initDb.js';


const server = app.listen(env.PORT,   () => {

    initDb()
 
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
