import useFetch from '../../hooks/useFetch.js';
import { getCategories } from '../../services/categoryService.js';
import { getTags } from '../../services/postService.js';

// Bộ lọc dùng chung cho trang Blog và Search. filters: { q, category, tag, sort }
export default function PostFilters({ filters, onChange, hideCategory = false, showKeyword = false }) {
  const { data: categories } = useFetch(getCategories);
  const { data: tags } = useFetch(getTags);
  const select = 'rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm outline-none focus:border-orange-400';

  return (
    <div className="mb-8 space-y-4">
      <div className="flex flex-wrap gap-3">
        {showKeyword && (
          <input
            defaultValue={filters.q}
            onKeyDown={(e) => e.key === 'Enter' && onChange({ q: e.target.value })}
            placeholder="Từ khoá... (Enter)"
            className={`${select} min-w-56 flex-1`}
            aria-label="Từ khoá"
          />
        )}
        {!hideCategory && (
          <select className={select} value={filters.category || ''} onChange={(e) => onChange({ category: e.target.value })} aria-label="Danh mục">
            <option value="">Tất cả danh mục</option>
            {categories?.map((c) => <option key={c._id} value={c.slug}>{c.name}</option>)}
          </select>
        )}
        <select className={select} value={filters.sort || 'newest'} onChange={(e) => onChange({ sort: e.target.value })} aria-label="Sắp xếp">
          <option value="newest">Mới nhất</option>
          <option value="popular">Xem nhiều</option>
        </select>
      </div>
      <div className="flex flex-wrap gap-2">
        {tags?.map((t) => (
          <button
            key={t.name}
            onClick={() => onChange({ tag: filters.tag === t.name ? '' : t.name })}
            className={`rounded-full px-3 py-1 text-xs font-medium transition ${filters.tag === t.name ? 'bg-orange-500 text-white' : 'bg-white text-gray-600 ring-1 ring-gray-200 hover:ring-orange-300'}`}
          >
            #{t.name}
          </button>
        ))}
      </div>
    </div>
  );
}
