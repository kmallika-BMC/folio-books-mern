import dotenv from 'dotenv';

dotenv.config();

const isProduction = process.env.NODE_ENV === 'production';

if (isProduction && !process.env.JWT_SECRET) {
  throw new Error('FATAL: JWT_SECRET environment variable must be set in production.');
}

if (isProduction && !process.env.MONGODB_URI) {
  throw new Error('FATAL: MONGODB_URI environment variable must be set in production.');
}

export const env = {
  nodeEnv: process.env.NODE_ENV || 'development',
  isProduction,
  isTest: process.env.NODE_ENV === 'test',
  port: Number(process.env.PORT) || 5555,
  mongoUri: process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/folio-bookstore',
  useInMemoryDb: process.env.USE_IN_MEMORY_DB === 'true',
  jwtSecret: process.env.JWT_SECRET || 'folio-dev-secret-change-in-production',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  clientUrls: [
    ...(process.env.CLIENT_URL || 'http://localhost:5173,http://127.0.0.1:5173')
      .split(',')
      .map((u) => u.trim()),
    process.env.RENDER_EXTERNAL_URL,
  ].filter(Boolean),
  cookieSecure: process.env.COOKIE_SECURE === 'true' || isProduction,
  rateLimitWindowMs: Number(process.env.RATE_LIMIT_WINDOW_MS) || 15 * 60 * 1000,
  rateLimitMax: Number(process.env.RATE_LIMIT_MAX) || 300,
};
