import { lazy, Suspense } from 'react';
import { Route, Routes } from 'react-router-dom';
import MainLayout from '../components/layout/MainLayout.jsx';
import AdminLayout from '../components/layout/AdminLayout.jsx';
import ProtectedRoute from './ProtectedRoute.jsx';
import AdminRoute from './AdminRoute.jsx';
import Loader from '../components/common/Loader.jsx';

// Trang người đọc
import Home from '../pages/public/Home.jsx';
import Blog from '../pages/public/Blog.jsx';
import PostDetail from '../pages/public/PostDetail.jsx';
import Category from '../pages/public/Category.jsx';
import Search from '../pages/public/Search.jsx';
import Author from '../pages/public/Author.jsx';
import About from '../pages/public/About.jsx';
import Contact from '../pages/public/Contact.jsx';
import NotFound from '../pages/public/NotFound.jsx';

// Tài khoản
import Login from '../pages/auth/Login.jsx';
import Register from '../pages/auth/Register.jsx';
import Profile from '../pages/auth/Profile.jsx';

// Quản trị: tải lười (lazy) để người đọc blog không phải tải code trình soạn thảo, biểu đồ
const Dashboard = lazy(() => import('../pages/admin/Dashboard.jsx'));
const PostManager = lazy(() => import('../pages/admin/PostManager.jsx'));
const PostEditor = lazy(() => import('../pages/admin/PostEditor.jsx'));
const AiWriter = lazy(() => import('../pages/admin/AiWriter.jsx'));
const Categories = lazy(() => import('../pages/admin/Categories.jsx'));
const Comments = lazy(() => import('../pages/admin/Comments.jsx'));
const Users = lazy(() => import('../pages/admin/Users.jsx'));
const Subscribers = lazy(() => import('../pages/admin/Subscribers.jsx'));
const Contacts = lazy(() => import('../pages/admin/Contacts.jsx'));

export default function AppRoutes() {
  return (
    <Suspense fallback={<Loader fullScreen />}>
    <Routes>
      <Route element={<MainLayout />}>
        <Route path="/" element={<Home />} />
        <Route path="/blog" element={<Blog />} />
        <Route path="/blog/:slug" element={<PostDetail />} />
        <Route path="/category/:slug" element={<Category />} />
        <Route path="/search" element={<Search />} />
        <Route path="/author/:username" element={<Author />} />
        <Route path="/about" element={<About />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route element={<ProtectedRoute />}>
          <Route path="/profile" element={<Profile />} />
        </Route>
        <Route path="*" element={<NotFound />} />
      </Route>

      {/* Khu vực quản trị: author + admin */}
      <Route path="/admin" element={<AdminRoute />}>
        <Route element={<AdminLayout />}>
          <Route index element={<Dashboard />} />
          <Route path="posts" element={<PostManager />} />
          <Route path="posts/new" element={<PostEditor />} />
          <Route path="posts/ai" element={<AiWriter />} />
          <Route path="posts/:id/edit" element={<PostEditor />} />
          {/* Chỉ admin */}
          <Route element={<AdminRoute roles={['admin']} />}>
            <Route path="categories" element={<Categories />} />
            <Route path="comments" element={<Comments />} />
            <Route path="users" element={<Users />} />
            <Route path="subscribers" element={<Subscribers />} />
            <Route path="contacts" element={<Contacts />} />
          </Route>
        </Route>
      </Route>
    </Routes>
    </Suspense>
  );
}
