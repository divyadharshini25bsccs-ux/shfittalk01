import { body } from 'express-validator';

export const updateProfileValidator = [
  body('name')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('Name cannot be empty.')
    .isLength({ min: 2, max: 80 })
    .withMessage('Name must be between 2 and 80 characters.'),
  body('preferences').optional().isObject().withMessage('Preferences must be an object.'),
  body('preferences.emailReminders').optional().isBoolean(),
  body('preferences.weeklySummary').optional().isBoolean(),
  body('preferences.privacyPrivateByDefault').optional().isBoolean(),
  body('preferences.allowAiSuggestions').optional().isBoolean(),
  body('preferences.dataTrainingConsent').optional().isBoolean(),
];

export const changePasswordValidator = [
  body('currentPassword').notEmpty().withMessage('Current password is required.'),
  body('newPassword')
    .isLength({ min: 8 })
    .withMessage('New password must be at least 8 characters long.')
    .matches(/[A-Z]/)
    .withMessage('New password must include an uppercase letter.')
    .matches(/[a-z]/)
    .withMessage('New password must include a lowercase letter.')
    .matches(/[0-9]/)
    .withMessage('New password must include a number.'),
  body('confirmPassword')
    .optional()
    .custom((value, { req }) => {
      if (value !== req.body.newPassword) {
        throw new Error('Passwords do not match.');
      }
      return true;
    }),
];

export const deleteAccountValidator = [
  body('password').notEmpty().withMessage('Please enter your password to confirm account deletion.'),
];
