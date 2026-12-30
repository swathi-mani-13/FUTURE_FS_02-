import { Router } from 'express';
import {
  createLead,
  deleteLead,
  getLeadById,
  getLeads,
  updateLead,
} from '../controllers/leadController.js';
import { createNote, getNotesByLead } from '../controllers/noteController.js';
import { protect } from '../middleware/authMiddleware.js';
import { validateObjectId } from '../middleware/validateMiddleware.js';

const router = Router();

router.use(protect);

router.get('/', getLeads);
router.post('/', createLead);
router.get('/:id', validateObjectId('id'), getLeadById);
router.put('/:id', validateObjectId('id'), updateLead);
router.delete('/:id', validateObjectId('id'), deleteLead);

router.get('/:id/notes', validateObjectId('id'), getNotesByLead);
router.post('/:id/notes', validateObjectId('id'), createNote);

export default router;
