import { Router } from 'express';
import { userController } from '../controllers/userController.js';
import { requireAuth } from '../middleware/authMiddleware.js';

const router = Router();

router.get('/me/circles', requireAuth, userController.getMyCircles);
router.get('/me/events', requireAuth, userController.getMyEvents);
router.patch('/me', requireAuth, userController.updateMyProfile);

router.get('/', userController.listRegisteredUsers);
router.get('/:id', userController.getUserById);
router.post('/:id/follow', requireAuth, userController.toggleFollowUser);

export default router;
