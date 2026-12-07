import { Router } from 'express';
import { achievements, leaderboard } from '../controllers/leaderboardController.js';
import { protect } from '../middleware/authMiddleware.js';
const router = Router();
router.get('/', protect, leaderboard);
router.get('/achievements', protect, achievements);
export default router;
