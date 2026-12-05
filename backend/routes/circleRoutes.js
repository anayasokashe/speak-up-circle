import { Router } from 'express';
import { announcementController } from '../controllers/announcementController.js';
import { circleController } from '../controllers/circleController.js';
import { optionalAuth, requireAuth } from '../middleware/authMiddleware.js';

const router = Router();

router.get('/', optionalAuth, circleController.getAllCircles);
router.post('/', requireAuth, circleController.createCircle);
router.get('/:id', optionalAuth, circleController.getCircleById);

router.post('/:id/follow', requireAuth, circleController.followCircle);
router.delete('/:id/follow', requireAuth, circleController.unfollowCircle);

router.post('/:id/join', requireAuth, circleController.joinCircle);
router.delete('/:id/join', requireAuth, circleController.leaveCircle);

router.get('/:id/announcements', announcementController.getCircleAnnouncements);
router.post(
  '/:id/announcements',
  requireAuth,
  announcementController.createCircleAnnouncement
);

export default router;
