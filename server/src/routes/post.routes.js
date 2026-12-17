import { Router } from 'express';
import { body } from 'express-validator';
import * as ctrl from '../controllers/post.controller.js';
import * as comments from '../controllers/comment.controller.js';
import { optionalAuth, protect } from '../middlewares/auth.js';
import { isStaff } from '../middlewares/isAdmin.js';
import validate from '../middlewares/validate.js';

const router = Router();

const postRules = [
  body('title').trim().notEmpty().withMessage('Vui lòng nhập tiêu đề').isLength({ max: 200 }).withMessage('Tiêu đề tối đa 200 ký tự'),
  body('category').isMongoId().withMessage('Vui lòng chọn danh mục'),
  body('status').optional().isIn(['draft', 'published']).withMessage('Trạng thái không hợp lệ'),
  body('tags').optional().isArray().withMessage('Tags phải là mảng'),
  body('featured').optional().isBoolean(),
  validate,
];

// Các route cố định phải đứng TRƯỚC '/:slug'
router.get('/', optionalAuth, ctrl.getPosts);
router.get('/featured', ctrl.getFeaturedPosts);
router.get('/popular', ctrl.getPopularPosts);
router.get('/tags', ctrl.getTags);
router.get('/id/:id', protect, isStaff, ctrl.getPostById);
router.get('/:slug', optionalAuth, ctrl.getPostBySlug);

router.post('/', protect, isStaff, postRules, ctrl.createPost);
router.put('/:id', protect, isStaff, postRules, ctrl.updatePost);
router.delete('/:id', protect, isStaff, ctrl.deletePost);
router.post('/:id/like', protect, ctrl.toggleLike);
router.post('/:id/view', ctrl.recordView);

// Bình luận của một bài
router.get('/:id/comments', comments.getCommentsByPost);
router.post(
  '/:id/comments',
  protect,
  body('content').trim().notEmpty().withMessage('Nội dung bình luận trống').isLength({ max: 1000 }).withMessage('Bình luận tối đa 1000 ký tự'),
  validate,
  comments.addComment,
);

export default router;
