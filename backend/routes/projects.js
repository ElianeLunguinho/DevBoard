import express from 'express';
import { 
  getProjects, 
  getProject, 
  createProject, 
  updateProject, 
  deleteProject,
  addMember,
  removeMember,
  getProjectAnalytics
} from '../controllers/projectController.js';
import { getTasks, createTask, reorderTasks } from '../controllers/taskController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

router.use(protect);

// Project routes
router.route('/')
  .get(getProjects)
  .post(createProject);

router.route('/:id')
  .get(getProject)
  .put(updateProject)
  .delete(deleteProject);

// Project members
router.post('/:id/members', addMember);
router.delete('/:id/members/:userId', removeMember);

// Project analytics
router.get('/:id/analytics', getProjectAnalytics);

// Project tasks
router.get('/:projectId/tasks', getTasks);
router.post('/:projectId/tasks', createTask);
router.put('/:projectId/tasks/reorder', reorderTasks);

export default router;

