import { Router } from 'express';
import {
  analyseThought,
  generateQuestions,
  generateBalancedThought,
  getDistortions,
} from '../controllers/cbtController.js';
import protect from '../middleware/auth.js';
import validate from '../middleware/validate.js';
import { cbtLimiter } from '../middleware/rateLimiter.js';
import {
  analyseThoughtValidator,
  generateQuestionsValidator,
  generateBalancedThoughtValidator,
} from '../validators/cbtValidator.js';

const router = Router();

// Public educational library endpoint
router.get('/distortions', getDistortions);

// Protected cognitive reframing endpoints
router.post('/analyse-thought', protect, cbtLimiter, analyseThoughtValidator, validate, analyseThought);
router.post('/generate-questions', protect, cbtLimiter, generateQuestionsValidator, validate, generateQuestions);
router.post(
  '/generate-balanced-thought',
  protect,
  cbtLimiter,
  generateBalancedThoughtValidator,
  validate,
  generateBalancedThought
);

export default router;
