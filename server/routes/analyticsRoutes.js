import { Router } from 'express';
import {
  getDashboardAnalytics,
  getThinkingTrapAnalytics,
  getEmotionAnalytics,
  getActivityAnalytics,
} from '../controllers/analyticsController.js';
import protect from '../middleware/auth.js';

const router = Router();

router.use(protect);

router.get('/dashboard', getDashboardAnalytics);
router.get('/thinking-traps', getThinkingTrapAnalytics);
router.get('/emotions', getEmotionAnalytics);
router.get('/activity', getActivityAnalytics);

export default router;
