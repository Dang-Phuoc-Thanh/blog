import { Navigate, Outlet, useLocation } from 'react-router-dom';
import useAuth from '../hooks/useAuth.js';
import Loader from '../components/common/Loader.jsx';

// roles: vai trò được phép vào. Mặc định author + admin (khu vực /admin).
export default function AdminRoute({ roles = ['author', 'admin'] }) {
  const { user, loading } = useAuth();
  const location = useLocation();
  if (loading) return <Loader fullScreen />;
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  if (!roles.includes(user.role)) return <Navigate to={user.role === 'user' ? '/' : '/admin'} replace />;
  return <Outlet />;
}
