import { Router } from 'express';
import { body } from 'express-validator';
import { generatePost, HOOKS, regenerateCover, TONES } from '../controllers/ai.controller.js';
import { IMAGE_STYLES } from '../utils/aiImage.js';
import { protect } from '../middlewares/auth.js';
import { isStaff } from '../middlewares/isAdmin.js';
import validate from '../middlewares/validate.js';

const router = Router();
router.use(protect, isStaff); // chỉ tác giả và admin

router.post(
  '/generate-post',
  body('topic').trim().isLength({ min: 5, max: 300 }).withMessage('Chủ đề cần từ 5 đến 300 ký tự'),
  body('category').isMongoId().withMessage('Vui lòng chọn danh mục'),
  body('hooks').optional().isArray({ max: 6 }).withMessage('Hook không hợp lệ'),
  body('hooks.*').isIn(Object.keys(HOOKS)).withMessage('Kiểu hook không hợp lệ'),
  body('customHook').optional().isString().isLength({ max: 300 }).withMessage('Hook riêng tối đa 300 ký tự'),
  body('tone').optional().isIn(Object.keys(TONES)).withMessage('Giọng văn không hợp lệ'),
  body('length').optional().isIn(['short', 'medium', 'long']).withMessage('Độ dài không hợp lệ'),
  body('imageStyle').optional().isIn([...Object.keys(IMAGE_STYLES), 'none']).withMessage('Loại hình ảnh không hợp lệ'),
  body('useSearch').optional().isBoolean(),
  validate,
  generatePost,
);

router.post(
  '/cover',
  body('prompt').trim().isLength({ min: 3, max: 400 }).withMessage('Mô tả ảnh cần từ 3 đến 400 ký tự'),
  body('imageStyle').optional().isIn(Object.keys(IMAGE_STYLES)).withMessage('Loại hình ảnh không hợp lệ'),
  validate,
  regenerateCover,
);

export default router;
