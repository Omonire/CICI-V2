import dotenv from 'dotenv';
import path from 'path';

dotenv.config({ path: path.resolve(__dirname, '../../.env') });
dotenv.config({ path: path.resolve(__dirname, '../../.env.local') });
dotenv.config();

function bool(value: string | undefined, fallback = false): boolean {
  if (value === undefined) return fallback;
  return ['1', 'true', 'yes', 'on'].includes(value.toLowerCase());
}

const rawDbUrl = (process.env.DATABASE_URL ?? '').trim();
const isSqlite = rawDbUrl.startsWith('sqlite:') || (!rawDbUrl && (process.env.NODE_ENV ?? 'development') !== 'production');

export const env = {
  nodeEnv: process.env.NODE_ENV ?? 'development',
  port: Number(process.env.PORT ?? 4000),
  isProd: (process.env.NODE_ENV ?? 'development') === 'production',
  dbType: (isSqlite ? 'sqlite' : 'postgres') as 'sqlite' | 'postgres',
  databaseUrl: rawDbUrl,
  jwtSecret: process.env.JWT_SECRET ?? 'insecure-dev-secret-change-me',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN ?? '7d',
  cookieSecure: bool(process.env.COOKIE_SECURE, false),
  seedOnStartup: bool(process.env.SEED_ON_STARTUP, true),
};
