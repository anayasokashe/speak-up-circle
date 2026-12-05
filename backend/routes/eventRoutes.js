import { Router } from 'express';
import { eventController } from '../controllers/eventController.js';
import { optionalAuth, requireAuth } from '../middleware/authMiddleware.js';

const router = Router();

router.get('/', optionalAuth, eventController.getAllEvents);
router.get('/upcoming', optionalAuth, eventController.getUpcomingEvents);
router.get('/:id', optionalAuth, eventController.getEventById);

router.post('/:id/register', requireAuth, eventController.registerForEvent);
router.delete('/:id/register', requireAuth, eventController.cancelEventRegistration);

export default router;
