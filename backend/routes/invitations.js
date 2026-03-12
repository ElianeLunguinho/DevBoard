import express from 'express';
import { 
  getInvitations, 
  sendInvitation, 
  acceptInvitation, 
  rejectInvitation,
  cancelInvitation 
} from '../controllers/invitationController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

router.use(protect);

router.get('/', getInvitations);
router.post('/', sendInvitation);
router.put('/:id/accept', acceptInvitation);
router.put('/:id/reject', rejectInvitation);
router.delete('/:id', cancelInvitation);

export default router;

