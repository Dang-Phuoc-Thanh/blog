import { useSearchParams } from 'react-router-dom';
import useFetch from './useFetch.js';
import { getPosts } from '../services/postService.js';

// Đọc bộ lọc từ URL (?q=&category=&tag=&sort=&page=) để có thể chia sẻ link kết quả lọc
export default function usePostQuery(fixed = {}) {
  const [params, setParams] = useSearchParams();
  const filters = {
    q: params.get('q') || '',
    category: params.get('category') || '',
    tag: params.get('tag') || '',
    sort: params.get('sort') || 'newest',
    page: Number(params.get('page')) || 1,
    ...fixed,
  };

  const key = JSON.stringify(filters);
  const result = useFetch(() => getPosts({ ...filters, limit: 9 }), [key]);

  const update = (changes) => {
    const next = new URLSearchParams(params);
    Object.entries(changes).forEach(([k, v]) => (v ? next.set(k, v) : next.delete(k)));
    if (!('page' in changes)) next.delete('page'); // đổi bộ lọc thì quay về trang 1
    setParams(next);
    if ('page' in changes) window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return { filters, update, ...result };
}
