import { connectDB, disconnectDB } from '../config/db.js';
import { validateEnv } from '../config/env.js';
import Admin from '../models/Admin.js';

async function seedAdmin() {
  try {
    validateEnv();
    await connectDB();

    const name = process.env.ADMIN_NAME || 'Swathi M';
    const email = process.env.ADMIN_EMAIL;
    const password = process.env.ADMIN_PASSWORD;

    if (!email || !password) {
      throw new Error(
        'Please set ADMIN_EMAIL and ADMIN_PASSWORD in backend/.env before running seed:admin.'
      );
    }

    if (password.length < 8) {
      throw new Error('ADMIN_PASSWORD must be at least 8 characters long.');
    }

    const existing = await Admin.findOne({ email: email.trim().toLowerCase() });
    if (existing) {
      existing.name = name.trim();
      existing.password = password;
      await existing.save();
      console.log(`Updated existing admin account: ${existing.email}`);
    } else {
      const admin = await Admin.create({
        name: name.trim(),
        email: email.trim().toLowerCase(),
        password,
        role: 'admin',
      });
      console.log(`Created initial admin account: ${admin.email}`);
    }
  } catch (error) {
    console.error('Seed admin error:', error.message);
    process.exitCode = 1;
  } finally {
    await disconnectDB();
  }
}

seedAdmin();
