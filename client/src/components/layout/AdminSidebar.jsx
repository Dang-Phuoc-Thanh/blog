import { NavLink } from 'react-router-dom';
import { FileText, FolderTree, Inbox, LayoutDashboard, Mail, MessageCircle, PenSquare, Sparkles, Users, ExternalLink } from 'lucide-react';
import Logo from './Logo.jsx';
import useAuth from '../../hooks/useAuth.js';

const mainMenu = [
  { to: '/admin', label: 'Tổng quan', icon: LayoutDashboard, end: true },
  { to: '/admin/posts', label: 'Bài viết', icon: FileText, end: true },
  { to: '/admin/posts/new', label: 'Viết bài mới', icon: PenSquare },
  { to: '/admin/posts/ai', label: 'Viết bài bằng AI', icon: Sparkles },
];

const adminMenu = [
  { to: '/admin/categories', label: 'Danh mục & tag', icon: FolderTree },
  { to: '/admin/comments', label: 'Bình luận', icon: MessageCircle },
  { to: '/admin/users', label: 'Người dùng', icon: Users },
  { to: '/admin/subscribers', label: 'Đăng ký bản tin', icon: Mail },
  { to: '/admin/contacts', label: 'Hộp thư liên hệ', icon: Inbox },
];

function MenuLink({ to, label, icon: Icon, end, onNavigate }) {
  return (
    <NavLink
      to={to}
      end={end}
      onClick={onNavigate}
      className={({ isActive }) => `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition ${isActive ? 'bg-orange-50 font-semibold text-orange-600' : 'text-gray-500 hover:translate-x-0.5 hover:bg-gray-50 hover:text-gray-800'}`}
    >
      <Icon size={18} /> {label}
    </NavLink>
  );
}

export default function AdminSidebar({ open, onClose }) {
  const { user, isAdmin } = useAuth();
  return (
    <>
      {open && <button className="fixed inset-0 z-30 bg-gray-900/40 lg:hidden" aria-label="Đóng menu" onClick={onClose} />}
      <aside className={`fixed inset-y-0 left-0 z-40 flex w-64 flex-col border-r border-gray-100 bg-white p-5 transition-transform lg:translate-x-0 ${open ? 'translate-x-0' : '-translate-x-full'}`}>
        <Logo to="/admin" subtitle={isAdmin ? 'TRANG QUẢN TRỊ' : 'GÓC TÁC GIẢ'} />
        <p className="mb-2 mt-8 px-3 text-[11px] font-bold tracking-widest text-gray-400">NỘI DUNG</p>
        <nav className="space-y-1">{mainMenu.map((m) => <MenuLink key={m.to} {...m} onNavigate={onClose} />)}</nav>
        {isAdmin && (
          <>
            <p className="mb-2 mt-6 px-3 text-[11px] font-bold tracking-widest text-gray-400">QUẢN LÝ</p>
            <nav className="space-y-1">{adminMenu.map((m) => <MenuLink key={m.to} {...m} onNavigate={onClose} />)}</nav>
          </>
        )}
        <div className="mt-auto border-t border-gray-100 pt-4">
          <a href="/" target="_blank" rel="noreferrer" className="mb-3 flex items-center gap-2 px-3 text-sm text-gray-500 hover:text-orange-600"><ExternalLink size={16} /> Xem trang blog</a>
          <div className="flex items-center gap-3 px-1">
            <img src={user?.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(user?.name || 'U')}`} alt="" className="h-9 w-9 rounded-full" />
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold">{user?.name}</p>
              <p className="text-xs text-gray-400">{user?.role === 'admin' ? 'Quản trị viên' : 'Tác giả'}</p>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
}
