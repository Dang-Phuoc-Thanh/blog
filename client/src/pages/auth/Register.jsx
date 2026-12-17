import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import useAuth from '../../hooks/useAuth.js';
import useDocumentMeta from '../../hooks/useDocumentMeta.js';
import Input from '../../components/common/Input.jsx';
import Button from '../../components/common/Button.jsx';
import AuthCard from './AuthCard.jsx';

export default function Register() {
  useDocumentMeta({ title: 'Đăng ký' });
  const { user, register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', username: '', email: '', password: '', confirm: '' });
  const [loading, setLoading] = useState(false);
  const set = (field) => (e) => setForm({ ...form, [field]: e.target.value });

  if (user) return <Navigate to="/" replace />;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.password.length < 6) return toast.error('Mật khẩu tối thiểu 6 ký tự');
    if (form.password !== form.confirm) return toast.error('Mật khẩu nhập lại không khớp');
    if (!/^[a-z0-9_]{3,20}$/.test(form.username)) return toast.error('Username 3–20 ký tự: chữ thường, số, dấu _');
    setLoading(true);
    try {
      const { confirm, ...payload } = form;
      await register(payload);
      toast.success('Tạo tài khoản thành công!');
      navigate('/');
    } catch (err) {
      toast.error(err.message);
      setLoading(false);
    }
  };

  return (
    <AuthCard title="Tạo tài khoản" subtitle="Tham gia cộng đồng marketer của MarketPulse.">
      <form onSubmit={handleSubmit} className="space-y-4">
        <Input label="Họ tên" required value={form.name} onChange={set('name')} />
        <Input label="Username" required value={form.username} onChange={set('username')} placeholder="vd: minhanh" />
        <Input label="Email" type="email" required value={form.email} onChange={set('email')} />
        <Input label="Mật khẩu" type="password" required value={form.password} onChange={set('password')} />
        <Input label="Nhập lại mật khẩu" type="password" required value={form.confirm} onChange={set('confirm')} />
        <Button loading={loading} className="w-full">Đăng ký</Button>
      </form>
      <p className="mt-6 text-center text-sm text-gray-500">
        Đã có tài khoản? <Link to="/login" className="font-semibold text-orange-600">Đăng nhập</Link>
      </p>
    </AuthCard>
  );
}
