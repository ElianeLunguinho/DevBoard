import express from 'express';
import { 
  getComments, 
  createComment, 
  updateComment, 
  deleteComment 
} from '../controllers/commentController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

router.use(protect);

router.route('/:id')
  .put(updateComment)
  .delete(deleteComment);

router.get('/:taskId', getComments);
router.post('/:taskId', createComment);

export default router;

