import { Router } from 'express';
import { body } from 'express-validator';
import * as ctrl from '../controllers/subscriber.controller.js';
import { protect } from '../middlewares/auth.js';
import { isAdmin } from '../middlewares/isAdmin.js';
import validate from '../middlewares/validate.js';

const router = Router();

router.post('/', body('email').trim().isEmail().withMessage('Email không hợp lệ'), validate, ctrl.subscribe);
router.get('/', protect, isAdmin, ctrl.getSubscribers);
router.get('/export', protect, isAdmin, ctrl.exportSubscribers);

export default router;
