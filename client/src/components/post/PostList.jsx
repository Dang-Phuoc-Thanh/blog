import PostCard from './PostCard.jsx';
import Loader from '../common/Loader.jsx';
import EmptyState from '../common/EmptyState.jsx';

export default function PostList({ posts, loading, error, emptyText = 'Không có bài viết nào' }) {
  if (loading) return <Loader />;
  if (error) return <EmptyState title="Đã có lỗi xảy ra" description={error} />;
  if (!posts?.length) return <EmptyState title={emptyText} description="Thử từ khoá hoặc bộ lọc khác nhé." />;
  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {posts.map((post) => <PostCard key={post._id} post={post} />)}
    </div>
  );
}
