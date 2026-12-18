import { useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Eye, Pencil, Plus, Sparkles, Star, Trash2 } from 'lucide-react';
import useAuth from '../../hooks/useAuth.js';
import useFetch from '../../hooks/useFetch.js';
import { deletePost, getPosts } from '../../services/postService.js';
import { formatDate, formatNumber } from '../../utils/formatDate.js';
import PageHeader from '../../components/admin/PageHeader.jsx';
import Loader from '../../components/common/Loader.jsx';
import Modal from '../../components/common/Modal.jsx';
import Button from '../../components/common/Button.jsx';
import Pagination from '../../components/common/Pagination.jsx';

export default function PostManager() {
  const { user, isAdmin } = useAuth();
  const [page, setPage] = useState(1);
  const [q, setQ] = useState('');
  const [toDelete, setToDelete] = useState(null);
  // Tác giả chỉ thấy bài của mình; admin thấy tất cả. status=all: gồm cả bản nháp.
  const { data, loading, refetch } = useFetch(
    () => getPosts({ page, limit: 10, q, status: 'all', author: isAdmin ? undefined : user._id }),
    [page, q, isAdmin, user._id],
  );

  const confirmDelete = async () => {
    try {
      await deletePost(toDelete._id);
      toast.success('Đã xoá bài viết');
      setToDelete(null);
      refetch();
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <>
      <PageHeader title="Quản lý bài viết" description={`${data?.total ?? 0} bài viết`}>
        <Link to="/admin/posts/ai" className="inline-flex items-center gap-2 rounded-lg border border-orange-200 bg-white px-4 py-2.5 text-sm font-semibold text-orange-600 hover:bg-orange-50"><Sparkles size={17} /> Viết bằng AI</Link>
        <Link to="/admin/posts/new" className="inline-flex items-center gap-2 rounded-lg bg-orange-500 px-4 py-2.5 text-sm font-semibold text-white hover:bg-orange-600"><Plus size={17} /> Viết bài</Link>
      </PageHeader>

      <input
        placeholder="Tìm theo tiêu đề... (Enter)"
        onKeyDown={(e) => { if (e.key === 'Enter') { setPage(1); setQ(e.target.value); } }}
        className="mb-4 w-full max-w-sm rounded-lg border border-gray-200 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-orange-400"
      />

      <div className="overflow-x-auto rounded-2xl bg-white ring-1 ring-gray-100">
        {loading ? <Loader /> : (
          <table className="w-full min-w-[760px] text-left text-sm">
            <thead className="border-b border-gray-100 text-xs uppercase tracking-wide text-gray-400">
              <tr><th className="p-4">Bài viết</th><th className="p-4">Danh mục</th><th className="p-4">Trạng thái</th><th className="p-4">Lượt xem</th><th className="p-4">Ngày tạo</th><th className="p-4 text-right">Thao tác</th></tr>
            </thead>
            <tbody>
              {data?.posts.map((post) => (
                <tr key={post._id} className="border-b border-gray-50 hover:bg-orange-50/40">
                  <td className="p-4">
                    <div className="flex items-center gap-3">
                      <img src={post.coverImage} alt="" className="h-10 w-14 rounded-md object-cover" />
                      <div className="min-w-0">
                        <p className="flex items-center gap-1 font-semibold text-gray-800">{post.featured && <Star size={14} className="shrink-0 fill-orange-400 text-orange-400" />}<span className="line-clamp-1">{post.title}</span></p>
                        <p className="text-xs text-gray-400">{post.author?.name}</p>
                      </div>
                    </div>
                  </td>
                  <td className="p-4 text-gray-600">{post.category?.name}</td>
                  <td className="p-4">
                    <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${post.status === 'published' ? 'bg-emerald-50 text-emerald-600' : 'bg-gray-100 text-gray-500'}`}>
                      {post.status === 'published' ? 'Đã đăng' : 'Bản nháp'}
                    </span>
                  </td>
                  <td className="p-4 text-gray-600">{formatNumber(post.views)}</td>
                  <td className="p-4 text-gray-500">{formatDate(post.createdAt)}</td>
                  <td className="p-4">
                    <div className="flex justify-end gap-1">
                      <Link to={`/blog/${post.slug}`} target="_blank" className="rounded-lg p-2 text-gray-400 hover:bg-gray-100" title="Xem"><Eye size={16} /></Link>
                      <Link to={`/admin/posts/${post._id}/edit`} className="rounded-lg p-2 text-gray-400 hover:bg-blue-50 hover:text-blue-600" title="Sửa"><Pencil size={16} /></Link>
                      <button onClick={() => setToDelete(post)} className="rounded-lg p-2 text-gray-400 hover:bg-red-50 hover:text-red-600" title="Xoá"><Trash2 size={16} /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
      <Pagination page={page} totalPages={data?.totalPages} onChange={setPage} />

      <Modal open={!!toDelete} title="Xoá bài viết?" onClose={() => setToDelete(null)}>
        <p className="text-sm text-gray-600">Bài “{toDelete?.title}” sẽ bị xoá vĩnh viễn cùng các bình luận.</p>
        <div className="mt-6 flex justify-end gap-2">
          <Button variant="secondary" onClick={() => setToDelete(null)}>Huỷ</Button>
          <Button variant="danger" onClick={confirmDelete}>Xoá</Button>
        </div>
      </Modal>
    </>
  );
}
