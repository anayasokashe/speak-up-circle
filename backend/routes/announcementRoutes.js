import { Router } from 'express';
import { announcementController } from '../controllers/announcementController.js';

const router = Router();

router.get('/', announcementController.getAllAnnouncements);

export default router;
