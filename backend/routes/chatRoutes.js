import { Router } from 'express';
import { chatController } from '../controllers/chatController.js';
import { requireAuth } from '../middleware/authMiddleware.js';

const router = Router();

router.get('/', requireAuth, chatController.getMyMessages);
router.post('/', requireAuth, chatController.sendMessage);
router.patch('/read/:partnerId', requireAuth, chatController.markConversationRead);

export default router;
