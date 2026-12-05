import { Router } from 'express';
import { postController } from '../controllers/postController.js';
import { requireAuth } from '../middleware/authMiddleware.js';

const router = Router();

router.get('/', postController.getAllPosts);
router.post('/', requireAuth, postController.createPost);
router.patch('/:id', requireAuth, postController.updatePost);
router.delete('/:id', requireAuth, postController.deletePost);
router.post('/:id/like', requireAuth, postController.toggleLike);
router.post('/:id/comments', requireAuth, postController.addComment);
router.post('/:id/share', requireAuth, postController.recordShare);

export default router;
