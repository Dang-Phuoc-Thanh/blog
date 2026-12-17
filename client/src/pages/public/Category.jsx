import { useParams } from 'react-router-dom';
import useFetch from '../../hooks/useFetch.js';
import useDocumentMeta from '../../hooks/useDocumentMeta.js';
import usePostQuery from '../../hooks/usePostQuery.js';
import { getCategories } from '../../services/categoryService.js';
import PostList from '../../components/post/PostList.jsx';
import Pagination from '../../components/common/Pagination.jsx';
import CategoryList from '../../components/widgets/CategoryList.jsx';
import PostFilters from '../../components/widgets/PostFilters.jsx';
import NotFound from './NotFound.jsx';

export default function Category() {
  const { slug } = useParams();
  const { data: categories, loading: catLoading } = useFetch(getCategories);
  const category = categories?.find((c) => c.slug === slug);
  const { filters, update, data, loading, error } = usePostQuery({ category: slug });
  useDocumentMeta({ title: category?.name, description: category?.description });

  if (!catLoading && !category) return <NotFound />;

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <div className="mb-8 rounded-3xl p-8" style={{ background: `${category?.color || '#F97316'}14` }}>
        <p className="text-sm font-semibold" style={{ color: category?.color }}>Chuyên đề</p>
        <h1 className="mt-1 text-3xl font-extrabold tracking-tight text-gray-900">{category?.name}</h1>
        <p className="mt-2 text-gray-600">{category?.description}</p>
      </div>
      <div className="grid gap-10 lg:grid-cols-[1fr_280px]">
        <div>
          <PostFilters filters={filters} onChange={update} hideCategory />
          <PostList posts={data?.posts} loading={loading} error={error} emptyText="Chuyên đề này chưa có bài viết" />
          <Pagination page={filters.page} totalPages={data?.totalPages} onChange={(page) => update({ page })} />
        </div>
        <aside><CategoryList /></aside>
      </div>
    </div>
  );
}
