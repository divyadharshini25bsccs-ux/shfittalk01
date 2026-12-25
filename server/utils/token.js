import jwt from 'jsonwebtoken';
import env from '../config/env.js';

export const signAuthToken = (userId) => {
  return jwt.sign({ sub: String(userId) }, env.jwtSecret, {
    expiresIn: env.jwtExpiresIn,
    issuer: 'selftalkshift',
  });
};

export const verifyAuthToken = (token) => {
  return jwt.verify(token, env.jwtSecret, { issuer: 'selftalkshift' });
};

const parseDurationToMs = (durationStr) => {
  const match = String(durationStr).match(/^(\d+)([smhd])$/);
  if (!match) return 7 * 24 * 60 * 60 * 1000;
  const amount = Number.parseInt(match[1], 10);
  const unit = match[2];
  const multipliers = { s: 1000, m: 60000, h: 3600000, d: 86400000 };
  return amount * multipliers[unit];
};

export const getAuthCookieOptions = () => ({
  httpOnly: true,
  secure: env.cookieSecure,
  sameSite: env.cookieSameSite,
  maxAge: parseDurationToMs(env.jwtExpiresIn),
  path: '/',
});

export const setAuthCookie = (res, userId) => {
  const token = signAuthToken(userId);
  res.cookie(env.cookieName, token, getAuthCookieOptions());
  return token;
};

export const clearAuthCookie = (res) => {
  res.clearCookie(env.cookieName, {
    httpOnly: true,
    secure: env.cookieSecure,
    sameSite: env.cookieSameSite,
    path: '/',
  });
};
