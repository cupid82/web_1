import { Router } from 'express';
import userRoutes from './userRoutes.js';

// This is the main router. It gathers all route groups together.
const router = Router();

// A simple health check so you can confirm the API is alive.
router.get('/health', (req, res) => {
  res.json({ status: 'ok' });
});

// All user-related endpoints live under /api/users
router.use('/users', userRoutes);

export default router;
