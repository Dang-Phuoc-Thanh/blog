import { useState } from 'react';
import toast from 'react-hot-toast';
import { Camera, KeyRound } from 'lucide-react';
import useAuth from '../../hooks/useAuth.js';
import useDocumentMeta from '../../hooks/useDocumentMeta.js';
import { changePassword, updateMe } from '../../services/userService.js';
import { uploadImage } from '../../services/uploadService.js';
import Input from '../../components/common/Input.jsx';
import Button from '../../components/common/Button.jsx';

const emptyPassword = { currentPassword: '', newPassword: '', confirm: '' };

function ChangePasswordForm() {
  const [form, setForm] = useState(emptyPassword);
  const [saving, setSaving] = useState(false);
  const set = (field) => (e) => setForm({ ...form, [field]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.newPassword.length < 6) return toast.error('Mật khẩu mới tối thiểu 6 ký tự');
    if (form.newPassword !== form.confirm) return toast.error('Mật khẩu nhập lại không khớp');
    setSaving(true);
    try {
      await changePassword({ currentPassword: form.currentPassword, newPassword: form.newPassword });
      toast.success('Đã đổi mật khẩu');
      setForm(emptyPassword);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="mt-6 space-y-4 rounded-3xl bg-white p-8 ring-1 ring-gray-100">
      <h2 className="flex items-center gap-2 text-lg font-bold text-gray-900"><KeyRound size={18} className="text-orange-500" /> Đổi mật khẩu</h2>
      <Input label="Mật khẩu hiện tại" type="password" autoComplete="current-password" required value={form.currentPassword} onChange={set('currentPassword')} />
      <div className="grid gap-4 sm:grid-cols-2">
        <Input label="Mật khẩu mới" type="password" autoComplete="new-password" required value={form.newPassword} onChange={set('newPassword')} />
        <Input label="Nhập lại mật khẩu mới" type="password" autoComplete="new-password" required value={form.confirm} onChange={set('confirm')} />
      </div>
      <Button loading={saving} variant="secondary">Đổi mật khẩu</Button>
    </form>
  );
}

const roleLabel = { admin: 'Quản trị viên', author: 'Tác giả', user: 'Thành viên' };

export default function Profile() {
  useDocumentMeta({ title: 'Hồ sơ của tôi' });
  const { user, setUser } = useAuth();
  const [form, setForm] = useState({ name: user.name, bio: user.bio || '', avatar: user.avatar || '' });
  const [saving, setSaving] = useState(false);

  const handleAvatar = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) return toast.error('Ảnh tối đa 2MB');
    const url = await uploadImage(file);
    setForm({ ...form, avatar: url });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      setUser(await updateMe(form));
      toast.success('Đã cập nhật hồ sơ');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="mx-auto max-w-2xl px-4 py-12">
      <h1 className="mb-8 text-3xl font-extrabold tracking-tight text-gray-900">Hồ sơ của tôi</h1>
      <form onSubmit={handleSubmit} className="space-y-5 rounded-3xl bg-white p-8 ring-1 ring-gray-100">
        <div className="flex items-center gap-5">
          <label className="group relative cursor-pointer">
            <img src={form.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(form.name)}`} alt="Ảnh đại diện" className="h-20 w-20 rounded-full object-cover" />
            <span className="absolute inset-0 grid place-items-center rounded-full bg-black/40 text-white opacity-0 transition group-hover:opacity-100"><Camera size={20} /></span>
            <input type="file" accept="image/*" className="hidden" onChange={handleAvatar} />
          </label>
          <div>
            <p className="font-bold">@{user.username}</p>
            <p className="text-sm text-gray-500">{user.email} · {roleLabel[user.role]}</p>
          </div>
        </div>
        <Input label="Họ tên" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
        <Input label="Giới thiệu bản thân" as="textarea" rows={4} value={form.bio} onChange={(e) => setForm({ ...form, bio: e.target.value })} />
        <Button loading={saving}>Lưu thay đổi</Button>
      </form>
      <ChangePasswordForm />
    </div>
  );
}
