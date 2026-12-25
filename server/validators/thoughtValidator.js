import { body, param } from 'express-validator';

export const thoughtIdValidator = [
  param('id').isMongoId().withMessage('Invalid thought record ID.'),
];

export const createThoughtValidator = [
  body('originalThought')
    .trim()
    .notEmpty()
    .withMessage('Please enter the thought you want to examine.')
    .isLength({ max: 1500 })
    .withMessage('Thought description cannot exceed 1500 characters.'),
  body('situation')
    .optional()
    .trim()
    .isLength({ max: 1500 })
    .withMessage('Situation description cannot exceed 1500 characters.'),
  body('thoughtDate').optional().isISO8601().withMessage('Please provide a valid date and time.'),
  body('emotions').optional().isArray({ max: 12 }).withMessage('Emotions must be a list of up to 12 items.'),
  body('otherEmotion').optional().trim().isLength({ max: 80 }),
  body('initialIntensity')
    .isInt({ min: 1, max: 10 })
    .withMessage('Initial emotional intensity must be between 1 and 10.'),
  body('cognitiveDistortions').optional().isArray({ max: 12 }),
  body('noneSelected').optional().isBoolean(),
  body('cbtQuestions').optional().isArray({ max: 10 }),
  body('userResponses').optional().isArray({ max: 10 }),
  body('balancedThought')
    .trim()
    .notEmpty()
    .withMessage('Please write or accept a balanced alternative thought before saving.')
    .isLength({ max: 1500 })
    .withMessage('Balanced thought cannot exceed 1500 characters.'),
  body('finalIntensity')
    .isInt({ min: 1, max: 10 })
    .withMessage('Final emotional intensity must be between 1 and 10.'),
  body('aiAssisted').optional().isBoolean(),
];

export const updateThoughtValidator = [
  ...thoughtIdValidator,
  body('originalThought')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('Original thought cannot be empty.')
    .isLength({ max: 1500 }),
  body('situation').optional().trim().isLength({ max: 1500 }),
  body('thoughtDate').optional().isISO8601(),
  body('emotions').optional().isArray({ max: 12 }),
  body('otherEmotion').optional().trim().isLength({ max: 80 }),
  body('initialIntensity').optional().isInt({ min: 1, max: 10 }),
  body('cognitiveDistortions').optional().isArray({ max: 12 }),
  body('noneSelected').optional().isBoolean(),
  body('cbtQuestions').optional().isArray({ max: 10 }),
  body('userResponses').optional().isArray({ max: 10 }),
  body('balancedThought')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('Balanced thought cannot be empty.')
    .isLength({ max: 1500 }),
  body('finalIntensity').optional().isInt({ min: 1, max: 10 }),
];
