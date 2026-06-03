import { createApp } from './src/app.js';
import { connectDatabase } from './src/config/db.js';
import { env } from './src/config/env.js';
import { ensureSystemUsers } from './src/services/bootstrapService.js';

const startServer = async () => {
  try {
    await connectDatabase();
    await ensureSystemUsers();

    const app = createApp();
    app.listen(env.port, () => {
      console.log(`Backend listening on http://localhost:${env.port}`);
    });
  } catch (error) {
    console.error('Failed to start server', error);
    process.exit(1);
  }
};

startServer();
