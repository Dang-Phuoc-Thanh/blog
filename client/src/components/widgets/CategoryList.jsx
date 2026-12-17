import { NavLink } from 'react-router-dom';
import useFetch from '../../hooks/useFetch.js';
import { getCategories } from '../../services/categoryService.js';

export default function CategoryList() {
  const { data: categories = [] } = useFetch(getCategories);
  return (
    <div className="rounded-2xl bg-white p-5 ring-1 ring-gray-100">
      <h3 className="mb-3 font-bold text-gray-900">Chuyên đề</h3>
      <ul className="space-y-1">
        {(categories || []).map((c) => (
          <li key={c._id}>
            <NavLink
              to={`/category/${c.slug}`}
              className={({ isActive }) => `flex items-center justify-between rounded-lg px-3 py-2 text-sm transition ${isActive ? 'bg-orange-50 font-semibold text-orange-600' : 'text-gray-600 hover:bg-gray-50'}`}
            >
              <span className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-full" style={{ background: c.color }} />
                {c.name}
              </span>
              <span className="text-xs text-gray-400">{c.postCount ?? ''}</span>
            </NavLink>
          </li>
        ))}
      </ul>
    </div>
  );
}
