import dotenv from 'dotenv';

dotenv.config();

const parseIntEnv = (value, fallback) => {
  const parsed = Number.parseInt(value, 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
};

const env = {
  nodeEnv: process.env.NODE_ENV || 'development',
  isProduction: process.env.NODE_ENV === 'production',
  port: parseIntEnv(process.env.PORT, 5000),
  mongodbUri: process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/selftalkshift',
  jwtSecret: process.env.JWT_SECRET || 'dev-only-insecure-secret-change-in-production-selftalkshift',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  cookieName: process.env.COOKIE_NAME || 'sts_token',
  cookieSecure: process.env.COOKIE_SECURE === 'true' || process.env.NODE_ENV === 'production',
  cookieSameSite: process.env.COOKIE_SAME_SITE || 'lax',
  clientUrl: process.env.CLIENT_URL || 'http://localhost:5173',
  rateLimitWindowMs: parseIntEnv(process.env.RATE_LIMIT_WINDOW_MS, 15 * 60 * 1000),
  rateLimitMax: parseIntEnv(process.env.RATE_LIMIT_MAX, 120),
  authRateLimitMax: parseIntEnv(process.env.AUTH_RATE_LIMIT_MAX, 20),
  cbtRateLimitMax: parseIntEnv(process.env.CBT_RATE_LIMIT_MAX, 40),
  aiProvider: (process.env.AI_PROVIDER || 'none').toLowerCase(),
  aiApiKey: process.env.AI_API_KEY || '',
  aiModel: process.env.AI_MODEL || '',
  aiTimeoutMs: parseIntEnv(process.env.AI_TIMEOUT_MS, 15000),
  resetTokenExpiresMinutes: parseIntEnv(process.env.RESET_TOKEN_EXPIRES_MINUTES, 30),
};

if (env.isProduction && env.jwtSecret.includes('dev-only-insecure-secret')) {
  throw new Error('JWT_SECRET must be set to a strong secret in production.');
}

export default env;
