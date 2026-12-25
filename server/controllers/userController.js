import User from '../models/User.js';
import ThoughtRecord from '../models/ThoughtRecord.js';
import ApiError from '../utils/apiError.js';
import asyncHandler from '../utils/asyncHandler.js';
import { cleanText } from '../utils/sanitize.js';
import { clearAuthCookie } from '../utils/token.js';

export const getProfile = asyncHandler(async (req, res) => {
  const totalRecords = await ThoughtRecord.countDocuments({ userId: req.user._id });
  res.json({
    success: true,
    user: req.user.toSafeObject(),
    stats: { totalRecords },
  });
});

export const updateProfile = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);
  if (!user) {
    throw ApiError.notFound('User account not found.');
  }

  if (req.body.name !== undefined) {
    user.name = cleanText(req.body.name, 80);
  }

  if (req.body.preferences && typeof req.body.preferences === 'object') {
    const allowedPrefs = [
      'emailReminders',
      'weeklySummary',
      'privacyPrivateByDefault',
      'allowAiSuggestions',
      'dataTrainingConsent',
    ];
    for (const key of allowedPrefs) {
      if (typeof req.body.preferences[key] === 'boolean') {
        user.preferences[key] = req.body.preferences[key];
      }
    }
  }

  await user.save();

  res.json({
    success: true,
    message: 'Your profile and preferences have been saved.',
    user: user.toSafeObject(),
  });
});

export const changePassword = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id).select('+password');
  if (!user) {
    throw ApiError.notFound('User account not found.');
  }

  const isMatch = await user.comparePassword(req.body.currentPassword);
  if (!isMatch) {
    throw ApiError.unauthorized('Your current password is incorrect.', 'INVALID_PASSWORD');
  }

  user.password = req.body.newPassword;
  await user.save();

  res.json({
    success: true,
    message: 'Your password has been updated successfully.',
  });
});

export const deleteAccount = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id).select('+password');
  if (!user) {
    throw ApiError.notFound('User account not found.');
  }

  const isMatch = await user.comparePassword(req.body.password);
  if (!isMatch) {
    throw ApiError.unauthorized('Incorrect password. Account deletion cancelled.', 'INVALID_PASSWORD');
  }

  await Promise.all([
    ThoughtRecord.deleteMany({ userId: user._id }),
    User.deleteOne({ _id: user._id }),
  ]);

  clearAuthCookie(res);

  res.json({
    success: true,
    message: 'Your account and all associated thought records have been permanently deleted.',
  });
});
