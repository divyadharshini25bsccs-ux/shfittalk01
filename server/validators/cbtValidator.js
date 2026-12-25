import { body } from 'express-validator';

export const analyseThoughtValidator = [
  body('thought')
    .trim()
    .notEmpty()
    .withMessage('Please enter a thought to reflect on.')
    .isLength({ max: 1500 })
    .withMessage('Thought description cannot exceed 1500 characters.'),
  body('situation').optional().trim().isLength({ max: 1500 }),
];

export const generateQuestionsValidator = [
  body('thought')
    .trim()
    .notEmpty()
    .withMessage('Original thought is required to generate questions.')
    .isLength({ max: 1500 }),
  body('situation').optional().trim().isLength({ max: 1500 }),
  body('emotions').optional().isArray({ max: 12 }),
  body('selectedDistortions').optional().isArray({ max: 12 }),
  body('noneSelected').optional().isBoolean(),
];

export const generateBalancedThoughtValidator = [
  body('originalThought')
    .trim()
    .notEmpty()
    .withMessage('Original thought is required.')
    .isLength({ max: 1500 }),
  body('situation').optional().trim().isLength({ max: 1500 }),
  body('emotions').optional().isArray({ max: 12 }),
  body('selectedDistortions').optional().isArray({ max: 12 }),
  body('questions').optional().isArray({ max: 10 }),
  body('responses').optional().isArray({ max: 10 }),
  body('variation').optional().isInt({ min: 0, max: 20 }),
];
