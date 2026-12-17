import useDocumentMeta from '../../hooks/useDocumentMeta.js';
import usePostQuery from '../../hooks/usePostQuery.js';
import PostList from '../../components/post/PostList.jsx';
import Pagination from '../../components/common/Pagination.jsx';
import PostFilters from '../../components/widgets/PostFilters.jsx';

export default function Blog() {
  useDocumentMeta({ title: 'Tất cả bài viết', description: 'Thư viện bài viết marketing của MarketPulse.' });
  const { filters, update, data, loading, error } = usePostQuery();

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <h1 className="text-3xl font-extrabold tracking-tight text-gray-900">Tất cả bài viết</h1>
      <p className="mb-8 mt-2 text-gray-500">{data?.total ?? 0} bài viết về marketing, thương hiệu và tăng trưởng.</p>
      <PostFilters filters={filters} onChange={update} />
      <PostList posts={data?.posts} loading={loading} error={error} />
      <Pagination page={filters.page} totalPages={data?.totalPages} onChange={(page) => update({ page })} />
    </div>
  );
}
