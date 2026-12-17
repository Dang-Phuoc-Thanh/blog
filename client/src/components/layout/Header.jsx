import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { LayoutDashboard, LogOut, Menu, User, X } from 'lucide-react';
import Logo from './Logo.jsx';
import SearchBar from '../widgets/SearchBar.jsx';
import useAuth from '../../hooks/useAuth.js';

const menu = [
  { to: '/', label: 'Trang chủ', end: true },
  { to: '/blog', label: 'Blog' },
  { to: '/category/case-study', label: 'Case Study' },
  { to: '/about', label: 'Giới thiệu' },
  { to: '/contact', label: 'Liên hệ' },
];

export default function Header() {
  const { user, logout, isStaff, isAdmin } = useAuth();
  const [open, setOpen] = useState(false);
  const [userMenu, setUserMenu] = useState(false);
  const navigate = useNavigate();

  const linkClass = ({ isActive }) => `text-sm font-medium transition ${isActive ? 'text-orange-600' : 'text-gray-600 hover:text-gray-900'}`;

  const handleLogout = () => {
    logout();
    setUserMenu(false);
    navigate('/');
  };

  return (
    <header className="sticky top-0 z-40 border-b border-gray-100 bg-white/90 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-6 px-4 sm:px-6">
        <Logo />
        <nav className="hidden items-center gap-6 lg:flex" aria-label="Điều hướng chính">
          {menu.map((m) => <NavLink key={m.to} to={m.to} end={m.end} className={linkClass}>{m.label}</NavLink>)}
        </nav>
        <SearchBar className="ml-auto hidden w-64 md:block" />

        {user ? (
          <div className="relative ml-auto md:ml-0">
            <button onClick={() => setUserMenu(!userMenu)} className="flex items-center gap-2 rounded-full p-1 hover:bg-gray-100" aria-label="Menu tài khoản">
              <img src={user.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(user.name)}`} alt="" className="h-8 w-8 rounded-full object-cover" />
            </button>
            {userMenu && (
              <div className="absolute right-0 mt-2 w-52 rounded-xl bg-white p-2 shadow-lg ring-1 ring-gray-100" onClick={() => setUserMenu(false)}>
                <p className="truncate px-3 py-2 text-sm font-semibold">{user.name}</p>
                <Link to="/profile" className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm hover:bg-gray-50"><User size={16} /> Hồ sơ</Link>
                {isStaff && <Link to="/admin" className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm hover:bg-gray-50"><LayoutDashboard size={16} /> {isAdmin ? 'Trang quản trị' : 'Góc tác giả'}</Link>}
                <button onClick={handleLogout} className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-red-600 hover:bg-red-50"><LogOut size={16} /> Đăng xuất</button>
              </div>
            )}
          </div>
        ) : (
          <div className="ml-auto hidden items-center gap-2 sm:flex md:ml-0">
            <Link to="/login" className="rounded-lg px-3 py-2 text-sm font-semibold text-gray-700 hover:bg-gray-100">Đăng nhập</Link>
            <Link to="/register" className="rounded-lg bg-orange-500 px-4 py-2 text-sm font-semibold text-white hover:bg-orange-600">Đăng ký</Link>
          </div>
        )}

        <button className="rounded-lg p-2 hover:bg-gray-100 lg:hidden" onClick={() => setOpen(!open)} aria-label="Mở menu" aria-expanded={open}>
          {open ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>

      {open && (
        <div className="border-t border-gray-100 bg-white px-4 py-4 lg:hidden">
          <SearchBar className="mb-3" onDone={() => setOpen(false)} />
          <nav className="flex flex-col gap-3" onClick={() => setOpen(false)}>
            {menu.map((m) => <NavLink key={m.to} to={m.to} end={m.end} className={linkClass}>{m.label}</NavLink>)}
            {!user && <><NavLink to="/login" className={linkClass}>Đăng nhập</NavLink><NavLink to="/register" className={linkClass}>Đăng ký</NavLink></>}
          </nav>
        </div>
      )}
    </header>
  );
}
