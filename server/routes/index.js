import { Router } from 'express';
import authRoutes from './authRoutes.js';
import thoughtRoutes from './thoughtRoutes.js';
import cbtRoutes from './cbtRoutes.js';
import analyticsRoutes from './analyticsRoutes.js';
import userRoutes from './userRoutes.js';

const router = Router();

router.get('/health', (_req, res) => {
  res.json({
    success: true,
    service: 'SelfTalkShift API',
    status: 'ok',
    timestamp: new Date().toISOString(),
  });
});

router.use('/auth', authRoutes);
router.use('/thoughts', thoughtRoutes);
router.use('/cbt', cbtRoutes);
router.use('/analytics', analyticsRoutes);
router.use('/users', userRoutes);

export default router;
