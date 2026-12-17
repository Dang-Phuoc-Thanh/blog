import { Router } from 'express';
import { body } from 'express-validator';
import * as ctrl from '../controllers/auth.controller.js';
import { protect } from '../middlewares/auth.js';
import validate from '../middlewares/validate.js';

const router = Router();

router.post(
  '/register',
  body('name').trim().notEmpty().withMessage('Vui lòng nhập họ tên'),
  body('username').trim().toLowerCase().matches(/^[a-z0-9_]{3,20}$/).withMessage('Username 3–20 ký tự: chữ thường, số, dấu _'),
  body('email').trim().isEmail().withMessage('Email không hợp lệ'),
  body('password').isLength({ min: 6 }).withMessage('Mật khẩu tối thiểu 6 ký tự'),
  validate,
  ctrl.register,
);
router.post(
  '/login',
  body('email').trim().isEmail().withMessage('Email không hợp lệ'),
  body('password').notEmpty().withMessage('Vui lòng nhập mật khẩu'),
  validate,
  ctrl.login,
);
router.get('/me', protect, ctrl.getMe);

export default router;
