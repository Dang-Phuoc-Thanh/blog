import { Link } from 'react-router-dom';

export default function CategoryBadge({ category }) {
  if (!category) return null;
  return (
    <Link
      to={`/category/${category.slug}`}
      className="inline-block rounded-full px-2.5 py-1 text-xs font-semibold"
      style={{ color: category.color, background: `${category.color}1a` }}
    >
      {category.name}
    </Link>
  );
}
