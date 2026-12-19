import { connectDatabase, disconnectDatabase } from '../config/db.js';
import { seedDatabase } from './seedData.js';

const run = async () => {
  try {
    await connectDatabase();
    await seedDatabase();
    console.log('[SEED] Completed successfully.');
  } catch (error) {
    console.error('[SEED] Failed:', error);
    process.exitCode = 1;
  } finally {
    await disconnectDatabase();
  }
};

run();
