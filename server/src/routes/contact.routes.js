import { Router } from 'express';
import { body } from 'express-validator';
import * as ctrl from '../controllers/contact.controller.js';
import { protect } from '../middlewares/auth.js';
import { isAdmin } from '../middlewares/isAdmin.js';
import validate from '../middlewares/validate.js';

const router = Router();

router.post(
  '/',
  body('name').trim().notEmpty().withMessage('Vui lòng nhập họ tên'),
  body('email').trim().isEmail().withMessage('Email không hợp lệ'),
  body('message').trim().notEmpty().withMessage('Vui lòng nhập nội dung').isLength({ max: 3000 }).withMessage('Nội dung tối đa 3000 ký tự'),
  validate,
  ctrl.sendContact,
);
router.get('/', protect, isAdmin, ctrl.getContacts);
router.patch('/:id', protect, isAdmin, ctrl.updateContact);

export default router;
