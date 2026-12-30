import { Router } from 'express';
import {
  createFollowUp,
  getFollowUps,
  updateFollowUp,
} from '../controllers/followUpController.js';
import { protect } from '../middleware/authMiddleware.js';
import { validateObjectId } from '../middleware/validateMiddleware.js';

const router = Router();

router.use(protect);

router.get('/', getFollowUps);
router.post('/', createFollowUp);
router.put('/:id', validateObjectId('id'), updateFollowUp);

export default router;
