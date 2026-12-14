import { Router } from 'express';
import {
  getCurrentBudget,
  createBudget,
  updateBudget,
} from '../controllers/budgetController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = Router();

router.use(protect);

router.route('/').get(getCurrentBudget).post(createBudget).put(updateBudget);

export default router;
