import User from '../models/User.js';
import env from '../config/env.js';
import ApiError from '../utils/apiError.js';
import { verifyAuthToken } from '../utils/token.js';
import asyncHandler from '../utils/asyncHandler.js';

export const protect = asyncHandler(async (req, _res, next) => {
  const token = req.cookies?.[env.cookieName];

  if (!token) {
    throw ApiError.unauthorized('Please sign in to access this resource.');
  }

  let decoded;
  try {
    decoded = verifyAuthToken(token);
  } catch {
    throw ApiError.unauthorized('Your session has expired. Please sign in again.');
  }

  const user = await User.findById(decoded.sub);
  if (!user) {
    throw ApiError.unauthorized('Account no longer exists. Please sign in again.');
  }

  req.user = user;
  next();
});

export default protect;
