import app from './app.js';
import pool from './config/db.js';
import env from './config/env.js';
import { startRealtime } from './services/realtime.service.js';



const startServer = async () => {
  try {
    await pool.query('SELECT 1');

    app.listen(env.port, () => {
      console.info(`Server running on http://localhost:${env.port} (${env.nodeEnv})`);
      startRealtime();
    });
  } catch (error) {
    console.error('Database connection failed:', error.message);
    process.exit(1);
  }
};

startServer();