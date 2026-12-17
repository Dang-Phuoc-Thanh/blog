import { Router } from 'express';
import { body } from 'express-validator';
import * as ctrl from '../controllers/user.controller.js';
import { protect } from '../middlewares/auth.js';
import { isAdmin } from '../middlewares/isAdmin.js';
import validate from '../middlewares/validate.js';

const router = Router();

router.get('/', protect, isAdmin, ctrl.getUsers);
router.put(
  '/me',
  protect,
  body('name').trim().notEmpty().withMessage('Vui lòng nhập họ tên'),
  body('bio').optional().isLength({ max: 300 }).withMessage('Giới thiệu tối đa 300 ký tự'),
  validate,
  ctrl.updateMe,
);
router.put(
  '/me/password',
  protect,
  body('currentPassword').notEmpty().withMessage('Vui lòng nhập mật khẩu hiện tại'),
  body('newPassword').isLength({ min: 6 }).withMessage('Mật khẩu mới tối thiểu 6 ký tự'),
  validate,
  ctrl.changePassword,
);
router.get('/:username', ctrl.getByUsername);
router.patch('/:id', protect, isAdmin, body('role').isIn(['user', 'author', 'admin']).withMessage('Vai trò không hợp lệ'), validate, ctrl.updateRole);
router.delete('/:id', protect, isAdmin, ctrl.deleteUser);

export default router;
