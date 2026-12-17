import { Router } from 'express';
import { body } from 'express-validator';
import * as ctrl from '../controllers/category.controller.js';
import { protect } from '../middlewares/auth.js';
import { isAdmin } from '../middlewares/isAdmin.js';
import validate from '../middlewares/validate.js';

const router = Router();
const rules = [
  body('name').trim().notEmpty().withMessage('Vui lòng nhập tên danh mục'),
  body('color').optional().matches(/^#[0-9a-fA-F]{6}$/).withMessage('Màu không hợp lệ'),
  validate,
];

router.get('/', ctrl.getCategories);
router.post('/', protect, isAdmin, rules, ctrl.createCategory);
router.put('/:id', protect, isAdmin, rules, ctrl.updateCategory);
router.delete('/:id', protect, isAdmin, ctrl.deleteCategory);

export default router;
