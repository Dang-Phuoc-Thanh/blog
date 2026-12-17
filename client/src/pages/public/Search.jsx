import useDocumentMeta from '../../hooks/useDocumentMeta.js';
import usePostQuery from '../../hooks/usePostQuery.js';
import PostList from '../../components/post/PostList.jsx';
import Pagination from '../../components/common/Pagination.jsx';
import PostFilters from '../../components/widgets/PostFilters.jsx';

export default function Search() {
  const { filters, update, data, loading, error } = usePostQuery();
  useDocumentMeta({ title: filters.q ? `Tìm kiếm: ${filters.q}` : 'Tìm kiếm' });

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <h1 className="text-3xl font-extrabold tracking-tight text-gray-900">
        {filters.q ? <>Kết quả cho “<span className="text-orange-500">{filters.q}</span>”</> : 'Tìm kiếm bài viết'}
      </h1>
      <p className="mb-8 mt-2 text-gray-500">Tìm thấy {data?.total ?? 0} bài viết</p>
      <PostFilters key={filters.q} filters={filters} onChange={update} showKeyword />
      <PostList posts={data?.posts} loading={loading} error={error} emptyText="Không tìm thấy bài viết phù hợp" />
      <Pagination page={filters.page} totalPages={data?.totalPages} onChange={(page) => update({ page })} />
    </div>
  );
}
