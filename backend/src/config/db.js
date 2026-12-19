import mongoose from 'mongoose';
import { env } from './env.js';

let memoryServer = null;

export const connectDatabase = async () => {
  mongoose.set('strictQuery', true);

  let uri = env.mongoUri;

  if (env.useInMemoryDb && !env.isProduction) {
    const { MongoMemoryServer } = await import('mongodb-memory-server');
    memoryServer = await MongoMemoryServer.create({
      instance: { dbName: 'folio-bookstore' },
    });
    uri = memoryServer.getUri();
    console.log('[DB] Running with in-memory MongoDB (development/demo mode)');
  }

  await mongoose.connect(uri, {
    serverSelectionTimeoutMS: 10000,
  });

  console.log(`[DB] Connected to MongoDB: ${mongoose.connection.name}`);
  return mongoose.connection;
};

export const disconnectDatabase = async () => {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }
  if (memoryServer) {
    await memoryServer.stop();
    memoryServer = null;
  }
};

export const isDatabaseReady = () => mongoose.connection.readyState === 1;
