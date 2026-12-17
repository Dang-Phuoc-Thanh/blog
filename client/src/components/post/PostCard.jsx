import { Link } from 'react-router-dom';
import { Clock, Eye } from 'lucide-react';
import CategoryBadge from './CategoryBadge.jsx';
import { formatDate, formatNumber } from '../../utils/formatDate.js';

// variant: "grid" (thẻ dọc) | "row" (ngang, dùng trong danh sách nhỏ)
export default function PostCard({ post, variant = 'grid' }) {
  if (variant === 'row') {
    return (
      <Link to={`/blog/${post.slug}`} className="group flex gap-3">
        <img src={post.coverImage} alt="" className="h-16 w-20 shrink-0 rounded-lg object-cover" loading="lazy" />
        <div className="min-w-0">
          <h4 className="line-clamp-2 text-sm font-semibold text-gray-800 group-hover:text-orange-600">{post.title}</h4>
          <p className="mt-1 flex items-center gap-1 text-xs text-gray-400"><Eye size={12} /> {formatNumber(post.views)} lượt xem</p>
        </div>
      </Link>
    );
  }

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl bg-white ring-1 ring-gray-100 transition hover:-translate-y-1 hover:shadow-lg hover:shadow-gray-200/60">
      <Link to={`/blog/${post.slug}`} className="aspect-[16/9] overflow-hidden">
        <img src={post.coverImage} alt={post.title} loading="lazy" className="h-full w-full object-cover transition duration-500 group-hover:scale-105" />
      </Link>
      <div className="flex flex-1 flex-col p-5">
        <div className="mb-3"><CategoryBadge category={post.category} /></div>
        <Link to={`/blog/${post.slug}`}>
          <h3 className="line-clamp-2 text-lg font-bold leading-snug text-gray-900 group-hover:text-orange-600">{post.title}</h3>
        </Link>
        <p className="mt-2 line-clamp-2 text-sm text-gray-500">{post.excerpt}</p>
        <div className="mt-auto flex items-center justify-between pt-5 text-xs text-gray-400">
          <Link to={`/author/${post.author?.username}`} className="flex items-center gap-2 hover:text-gray-700">
            <img src={post.author?.avatar} alt="" className="h-6 w-6 rounded-full" />
            <span className="font-medium text-gray-600">{post.author?.name}</span>
          </Link>
          <span className="flex items-center gap-3">
            <span>{formatDate(post.createdAt)}</span>
            <span className="flex items-center gap-1"><Clock size={12} /> {post.readingTime} phút</span>
          </span>
        </div>
      </div>
    </article>
  );
}
