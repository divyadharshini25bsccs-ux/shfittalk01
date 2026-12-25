import crypto from 'crypto';
import User from '../models/User.js';
import env from '../config/env.js';
import ApiError from '../utils/apiError.js';
import asyncHandler from '../utils/asyncHandler.js';
import { setAuthCookie, clearAuthCookie } from '../utils/token.js';
import { cleanText } from '../utils/sanitize.js';

export const register = asyncHandler(async (req, res) => {
  const name = cleanText(req.body.name, 80);
  const email = req.body.email.toLowerCase().trim();
  const { password } = req.body;

  const existing = await User.findOne({ email });
  if (existing) {
    throw ApiError.conflict('An account with this email already exists.', 'EMAIL_EXISTS');
  }

  const user = await User.create({
    name,
    email,
    password,
  });

  setAuthCookie(res, user._id);

  res.status(201).json({
    success: true,
    message: 'Welcome to SelfTalkShift. Your account has been created.',
    user: user.toSafeObject(),
  });
});

export const login = asyncHandler(async (req, res) => {
  const email = req.body.email.toLowerCase().trim();
  const { password } = req.body;

  const user = await User.findOne({ email }).select('+password');
  if (!user) {
    throw ApiError.unauthorized('Invalid email or password.', 'INVALID_CREDENTIALS');
  }

  const isMatch = await user.comparePassword(password);
  if (!isMatch) {
    throw ApiError.unauthorized('Invalid email or password.', 'INVALID_CREDENTIALS');
  }

  setAuthCookie(res, user._id);

  res.json({
    success: true,
    message: 'Signed in successfully.',
    user: user.toSafeObject(),
  });
});

export const logout = asyncHandler(async (_req, res) => {
  clearAuthCookie(res);
  res.json({
    success: true,
    message: 'Signed out successfully.',
  });
});

export const getMe = asyncHandler(async (req, res) => {
  res.json({
    success: true,
    user: req.user.toSafeObject(),
  });
});

export const forgotPassword = asyncHandler(async (req, res) => {
  const email = req.body.email.toLowerCase().trim();
  const user = await User.findOne({ email });

  // Always return a generic response to prevent email enumeration
  const genericResponse = {
    success: true,
    message:
      'If an account exists for that email address, password reset instructions have been prepared.',
  };

  if (!user) {
    return res.json(genericResponse);
  }

  const rawToken = crypto.randomBytes(32).toString('hex');
  const hashedToken = crypto.createHash('sha256').update(rawToken).digest('hex');

  user.passwordResetToken = hashedToken;
  user.passwordResetExpires = new Date(Date.now() + env.resetTokenExpiresMinutes * 60 * 1000);
  await user.save({ validateBeforeSave: false });

  if (!env.isProduction) {
    const resetLink = `${env.clientUrl}/reset-password?token=${rawToken}`;
    console.log(`[DEV] Password reset link generated for user ${user._id}: ${resetLink}`);
    return res.json({
      ...genericResponse,
      devResetToken: rawToken,
    });
  }

  return res.json(genericResponse);
});

export const resetPassword = asyncHandler(async (req, res) => {
  const { token, password } = req.body;
  const hashedToken = crypto.createHash('sha256').update(String(token)).digest('hex');

  const user = await User.findOne({
    passwordResetToken: hashedToken,
    passwordResetExpires: { $gt: new Date() },
  }).select('+passwordResetToken +passwordResetExpires');

  if (!user) {
    throw ApiError.badRequest(
      'This password reset link is invalid or has expired. Please request a new one.',
      null,
      'INVALID_RESET_TOKEN'
    );
  }

  user.password = password;
  user.passwordResetToken = null;
  user.passwordResetExpires = null;
  await user.save();

  clearAuthCookie(res);

  res.json({
    success: true,
    message: 'Your password has been updated. You can now sign in with your new password.',
  });
});
