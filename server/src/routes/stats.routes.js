import { Router } from 'express';
import { getMyStats, getStats } from '../controllers/stats.controller.js';
import { protect } from '../middlewares/auth.js';
import { isAdmin, isStaff } from '../middlewares/isAdmin.js';

const router = Router();
router.get('/', protect, isAdmin, getStats);
router.get('/me', protect, isStaff, getMyStats); // thống kê bài của chính tác giả
export default router;
