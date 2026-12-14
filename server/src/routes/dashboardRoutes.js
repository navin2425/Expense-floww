import { Router } from 'express';
import {
  getDashboardSummary,
  getDashboardCategories,
  getDashboardMonthly,
} from '../controllers/dashboardController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = Router();

router.use(protect);

router.get('/summary', getDashboardSummary);
router.get('/categories', getDashboardCategories);
router.get('/monthly', getDashboardMonthly);

export default router;
