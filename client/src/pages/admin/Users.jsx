import toast from 'react-hot-toast';
import { Trash2 } from 'lucide-react';
import useAuth from '../../hooks/useAuth.js';
import useFetch from '../../hooks/useFetch.js';
import { deleteUser, getUsers, updateUserRole } from '../../services/userService.js';
import { formatDate } from '../../utils/formatDate.js';
import PageHeader from '../../components/admin/PageHeader.jsx';
import Loader from '../../components/common/Loader.jsx';

export default function Users() {
  const { user: me } = useAuth();
  const { data: users, setData, loading } = useFetch(getUsers);

  const changeRole = async (id, role) => {
    try {
      const updated = await updateUserRole(id, role);
      setData(users.map((u) => (u._id === id ? updated : u)));
      toast.success('Đã đổi vai trò');
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleDelete = async (u) => {
    if (!window.confirm(`Xoá người dùng ${u.name}?`)) return;
    try {
      await deleteUser(u._id);
      setData(users.filter((x) => x._id !== u._id));
      toast.success('Đã xoá người dùng');
    } catch (err) {
      toast.error(err.message);
    }
  };

  if (loading) return <Loader />;
  return (
    <>
      <PageHeader title="Người dùng" description={`${users?.length || 0} tài khoản`} />
      <div className="overflow-x-auto rounded-2xl bg-white ring-1 ring-gray-100">
        <table className="w-full min-w-[640px] text-left text-sm">
          <thead className="border-b border-gray-100 text-xs uppercase tracking-wide text-gray-400">
            <tr><th className="p-4">Người dùng</th><th className="p-4">Email</th><th className="p-4">Vai trò</th><th className="p-4">Ngày tham gia</th><th className="p-4" /></tr>
          </thead>
          <tbody>
            {users?.map((u) => (
              <tr key={u._id} className="border-b border-gray-50">
                <td className="p-4">
                  <div className="flex items-center gap-3">
                    <img src={u.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(u.name)}`} alt="" className="h-9 w-9 rounded-full" />
                    <div><p className="font-semibold">{u.name}</p><p className="text-xs text-gray-400">@{u.username}</p></div>
                  </div>
                </td>
                <td className="p-4 text-gray-600">{u.email}</td>
                <td className="p-4">
                  <select value={u.role} disabled={u._id === me._id} onChange={(e) => changeRole(u._id, e.target.value)} className="rounded-lg border border-gray-200 px-2 py-1.5 text-sm disabled:opacity-50" aria-label="Vai trò">
                    <option value="user">Thành viên</option>
                    <option value="author">Tác giả</option>
                    <option value="admin">Quản trị viên</option>
                  </select>
                </td>
                <td className="p-4 text-gray-500">{formatDate(u.createdAt)}</td>
                <td className="p-4 text-right">
                  {u._id !== me._id && <button onClick={() => handleDelete(u)} className="rounded-lg p-2 text-gray-400 hover:bg-red-50 hover:text-red-600" title="Xoá"><Trash2 size={16} /></button>}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
