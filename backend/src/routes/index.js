import { Router } from 'express';
import userRoutes from './userRoutes.js';
import paymentRoutes from './paymentRoutes.js';

const router = Router();

// Health check, so you can confirm the API is alive.
router.get('/health', (req, res) => {
  res.json({ status: 'ok' });
});

router.use('/users', userRoutes);
router.use('/payments', paymentRoutes);

export default router;
