import app from './app.js';
import env from './config/env.js';
import { connectDatabase, disconnectDatabase } from './config/db.js';

let server;

const startServer = async () => {
  try {
    await connectDatabase();
    server = app.listen(env.port, () => {
      console.log(`[SERVER] SelfTalkShift API running in ${env.nodeEnv} mode on http://localhost:${env.port}`);
      console.log(`[CBT] AI provider: ${env.aiProvider} (${env.aiApiKey ? 'configured' : 'rule-based fallback active'})`);
    });
  } catch (err) {
    console.error('[SERVER] Failed to start:', err.message);
    process.exit(1);
  }
};

const shutdown = async (signal) => {
  console.log(`\n[SERVER] Received ${signal}. Shutting down gracefully...`);
  if (server) {
    server.close(async () => {
      await disconnectDatabase();
      process.exit(0);
    });
  } else {
    await disconnectDatabase();
    process.exit(0);
  }
};

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));

startServer();
