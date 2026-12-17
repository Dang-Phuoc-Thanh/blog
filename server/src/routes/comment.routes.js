import { Router } from 'express';
import * as ctrl from '../controllers/comment.controller.js';
import { protect } from '../middlewares/auth.js';
import { isAdmin } from '../middlewares/isAdmin.js';

// Bình luận theo bài nằm trong post.routes.js (/api/posts/:id/comments)
const router = Router();

router.get('/', protect, isAdmin, ctrl.getAllComments);
router.delete('/:id', protect, ctrl.deleteComment);

export default router;
