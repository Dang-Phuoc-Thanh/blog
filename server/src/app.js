import express from 'express';
import cors from 'cors';
import authRoutes from './routes/auth.routes.js';
import postRoutes from './routes/post.routes.js';
import categoryRoutes from './routes/category.routes.js';
import commentRoutes from './routes/comment.routes.js';
import subscriberRoutes from './routes/subscriber.routes.js';
import contactRoutes from './routes/contact.routes.js';
import userRoutes from './routes/user.routes.js';
import statsRoutes from './routes/stats.routes.js';
import uploadRoutes from './routes/upload.routes.js';
import aiRoutes from './routes/ai.routes.js';
import { errorHandler, notFound } from './middlewares/errorHandler.js';

const app = express();

// CLIENT_URL có thể ghi nhiều địa chỉ, cách nhau bởi dấu phẩy.
// Khi dev (không phải production) chấp nhận mọi cổng localhost: Vite tự nhảy sang 5174, 5175...
// nếu 5173 đang bận, mà CORS chặn thì giao diện sẽ báo "Không kết nối được máy chủ".
const allowedOrigins = (process.env.CLIENT_URL || 'http://localhost:5173').split(',').map((s) => s.trim());
const isLocalDev = (origin) => process.env.NODE_ENV !== 'production' && /^http:\/\/(localhost|127\.0\.0\.1):\d+$/.test(origin);
app.use(cors({ origin: (origin, cb) => cb(null, !origin || allowedOrigins.includes(origin) || isLocalDev(origin)) }));
app.use(express.json({ limit: '2mb' }));
app.use('/uploads', express.static('uploads'));

app.get('/api/health', (req, res) => res.json({ success: true, message: 'MarketPulse API đang chạy' }));

app.use('/api/auth', authRoutes);
app.use('/api/posts', postRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/comments', commentRoutes);
app.use('/api/subscribers', subscriberRoutes);
app.use('/api/contacts', contactRoutes);
app.use('/api/users', userRoutes);
app.use('/api/stats', statsRoutes);
app.use('/api/upload', uploadRoutes);
app.use('/api/ai', aiRoutes);

app.use(notFound);
app.use(errorHandler);

export default app;
