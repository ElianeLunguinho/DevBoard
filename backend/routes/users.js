import express from 'express';
import { 
  getUsers, 
  getUserById, 
  updateProfile, 
  updatePassword,
  getUserProjects,
  searchUsers 
} from '../controllers/userController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

router.use(protect);

router.get('/', getUsers);
router.get('/search', searchUsers);
router.get('/profile/projects', getUserProjects);
router.get('/:id', getUserById);
router.put('/profile', updateProfile);
router.put('/password', updatePassword);

export default router;

