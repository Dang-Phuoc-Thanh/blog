import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search } from 'lucide-react';

export default function SearchBar({ initial = '', className = '', onDone }) {
  const [q, setQ] = useState(initial);
  const navigate = useNavigate();

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!q.trim()) return;
    navigate(`/search?q=${encodeURIComponent(q.trim())}`);
    onDone?.();
  };

  return (
    <form onSubmit={handleSubmit} className={`relative ${className}`} role="search">
      <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
      <input
        value={q}
        onChange={(e) => setQ(e.target.value)}
        placeholder="Tìm bài viết..."
        aria-label="Tìm kiếm bài viết"
        className="w-full rounded-full border border-gray-200 bg-gray-50 py-2 pl-9 pr-4 text-sm outline-none focus:border-orange-400 focus:bg-white"
      />
    </form>
  );
}
