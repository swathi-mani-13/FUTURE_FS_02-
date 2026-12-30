import { Router } from 'express';
import { getDashboardStats, getRecentLeads } from '../controllers/dashboardController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = Router();

router.use(protect);

router.get('/stats', getDashboardStats);
router.get('/recent-leads', getRecentLeads);

export default router;
