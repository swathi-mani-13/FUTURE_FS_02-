import app from './app.js';
import { connectDB } from './config/db.js';
import { env, validateEnv } from './config/env.js';
import Admin from './models/Admin.js';

async function startServer() {
  try {
    validateEnv();
    await connectDB();

    if (
      env.useInMemoryDb &&
      process.env.ADMIN_EMAIL &&
      process.env.ADMIN_PASSWORD
    ) {
      const existingCount = await Admin.countDocuments();
      if (existingCount === 0) {
        await Admin.create({
          name: process.env.ADMIN_NAME || 'Swathi M',
          email: process.env.ADMIN_EMAIL.trim().toLowerCase(),
          password: process.env.ADMIN_PASSWORD,
          role: 'admin',
        });
        console.log(`Dev admin ready: ${process.env.ADMIN_EMAIL}`);
      }
    }

    app.listen(env.port, () => {
      console.log(`CRM API server running on http://localhost:${env.port}`);
    });
  } catch (error) {
    console.error('Failed to start server:', error.message);
    process.exit(1);
  }
}

startServer();
