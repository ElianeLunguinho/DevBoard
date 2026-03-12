import express from 'express';
import { 
  getTask, 
  createTask, 
  updateTask, 
  updateTaskStatus,
  deleteTask 
} from '../controllers/taskController.js';
import { getComments, createComment } from '../controllers/commentController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

router.use(protect);

// Task routes
router.route('/:id')
  .get(getTask)
  .put(updateTask)
  .delete(deleteTask);

// Update task status (for drag and drop)
router.put('/:id/status', updateTaskStatus);

// Task comments
router.get('/:taskId/comments', getComments);
router.post('/:taskId/comments', createComment);

export default router;

