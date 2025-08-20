import 'reflect-metadata';
import { config } from 'dotenv';
import { AppDataSource } from '../config/database.config';
import { AdminSeed } from './admin-seed';

// Load environment variables
config();

async function runSeeds() {
  try {
    // Initialize database connection
    await AppDataSource.initialize();
    console.log('🔌 Database connected');

    // Run admin seed
    const adminSeed = new AdminSeed();
    await adminSeed.run(AppDataSource);

    console.log('🌱 All seeds completed successfully!');
  } catch (error) {
    console.error('❌ Error running seeds:', error);
  } finally {
    await AppDataSource.destroy();
    process.exit(0);
  }
}

runSeeds();