import express from 'express';
import { getDashboardStats, getMyStats } from '../controllers/dashboardController.js';
import { protect, adminOnly, teacherOnly } from '../middleware/auth.js';

const router = express.Router();

router.get('/stats', protect, adminOnly, getDashboardStats);
router.get('/my-stats', protect, teacherOnly, getMyStats);

export default router;