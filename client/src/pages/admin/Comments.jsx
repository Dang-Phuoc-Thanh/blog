import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Trash2 } from 'lucide-react';
import useFetch from '../../hooks/useFetch.js';
import { deleteComment, getAllComments } from '../../services/commentService.js';
import { formatDate } from '../../utils/formatDate.js';
import PageHeader from '../../components/admin/PageHeader.jsx';
import Loader from '../../components/common/Loader.jsx';
import EmptyState from '../../components/common/EmptyState.jsx';

export default function Comments() {
  const { data: comments, setData, loading } = useFetch(getAllComments);

  const handleDelete = async (id) => {
    if (!window.confirm('Xoá bình luận này?')) return;
    try {
      await deleteComment(id);
      setData(comments.filter((c) => c._id !== id));
      toast.success('Đã xoá bình luận');
    } catch (err) {
      toast.error(err.message);
    }
  };

  if (loading) return <Loader />;
  return (
    <>
      <PageHeader title="Bình luận" description={`${comments?.length || 0} bình luận`} />
      {!comments?.length ? <EmptyState title="Chưa có bình luận nào" /> : (
        <div className="space-y-3">
          {comments.map((c) => (
            <div key={c._id} className="flex gap-4 rounded-2xl bg-white p-5 ring-1 ring-gray-100">
              <img src={c.user?.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(c.user?.name || 'U')}`} alt="" className="h-10 w-10 rounded-full" />
              <div className="min-w-0 flex-1">
                <p className="text-sm"><b>{c.user?.name}</b> <span className="text-gray-400">trong</span> <Link to={`/blog/${c.post?.slug}`} target="_blank" className="font-medium text-orange-600 hover:underline">{c.post?.title}</Link></p>
                <p className="mt-1 text-sm text-gray-700">{c.content}</p>
                <p className="mt-1 text-xs text-gray-400">{formatDate(c.createdAt)}</p>
              </div>
              <button onClick={() => handleDelete(c._id)} className="self-start rounded-lg p-2 text-gray-400 hover:bg-red-50 hover:text-red-600" title="Xoá"><Trash2 size={16} /></button>
            </div>
          ))}
        </div>
      )}
    </>
  );
}
