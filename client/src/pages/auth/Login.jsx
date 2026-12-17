import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import useAuth from '../../hooks/useAuth.js';
import useDocumentMeta from '../../hooks/useDocumentMeta.js';
import Input from '../../components/common/Input.jsx';
import Button from '../../components/common/Button.jsx';
import AuthCard from './AuthCard.jsx';
import { USE_MOCK } from '../../services/api.js';

export default function Login() {
  useDocumentMeta({ title: 'Đăng nhập' });
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);

  if (user) return <Navigate to="/" replace />;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const loggedIn = await login(form);
      toast.success(`Chào mừng trở lại, ${loggedIn.name}!`);
      const fallback = loggedIn.role === 'user' ? '/' : '/admin';
      navigate(location.state?.from || fallback, { replace: true });
    } catch (err) {
      toast.error(err.message);
      setLoading(false);
    }
  };

  return (
    <AuthCard title="Đăng nhập" subtitle="Bình luận, thả tim và lưu những bài viết bạn thích.">
      <form onSubmit={handleSubmit} className="space-y-4">
        <Input label="Email" type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
        <Input label="Mật khẩu" type="password" required value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
        <Button loading={loading} className="w-full">Đăng nhập</Button>
      </form>
      <p className="mt-6 text-center text-sm text-gray-500">
        Chưa có tài khoản? <Link to="/register" className="font-semibold text-orange-600">Đăng ký</Link>
      </p>
      {USE_MOCK && (
        <div className="mt-6 rounded-xl bg-gray-50 p-4 text-xs text-gray-500">
          <p className="mb-1 font-semibold text-gray-700">Tài khoản demo (mật khẩu 123456):</p>
          <p>admin@marketpulse.vn · author@marketpulse.vn · user@marketpulse.vn</p>
        </div>
      )}
    </AuthCard>
  );
}
