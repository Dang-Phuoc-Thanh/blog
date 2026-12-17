import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { Eye, FileText, Heart, MessageCircle, Pencil } from 'lucide-react';
import useFetch from '../../hooks/useFetch.js';
import useFlipList from '../../hooks/useFlipList.js';
import { getMyStats } from '../../services/statsService.js';
import { formatDate, formatNumber } from '../../utils/formatDate.js';
import MetricCard from './MetricCard.jsx';
import Loader from '../common/Loader.jsx';
import EmptyState from '../common/EmptyState.jsx';

const RANGES = [
  { value: 0, label: 'Tất cả' },
  { value: 7, label: '7 ngày' },
  { value: 30, label: '30 ngày' },
  { value: 90, label: '90 ngày' },
];
const STATUSES = [
  { value: 'all', label: 'Tất cả' },
  { value: 'published', label: 'Đã đăng' },
  { value: 'draft', label: 'Bản nháp' },
];
const SORTS = [
  { value: 'views', label: 'Xem nhiều' },
  { value: 'likes', label: 'Nhiều tim' },
  { value: 'comments', label: 'Nhiều bình luận' },
  { value: 'newest', label: 'Mới nhất' },
];

// Nhóm nút dạng "pill"; nền cam trượt theo lựa chọn
function Segmented({ options, value, onChange, label }) {
  const index = Math.max(0, options.findIndex((o) => o.value === value));
  return (
    <div role="group" aria-label={label} className="relative grid rounded-lg bg-gray-100 p-1 text-xs font-semibold" style={{ gridTemplateColumns: `repeat(${options.length}, minmax(0, 1fr))` }}>
      <span
        className="absolute inset-y-1 left-1 rounded-md bg-white shadow-sm transition-transform duration-300 ease-out motion-reduce:transition-none"
        style={{ width: `calc((100% - 0.5rem) / ${options.length})`, transform: `translateX(${index * 100}%)` }}
      />
      {options.map((o) => (
        <button
          key={o.value}
          onClick={() => onChange(o.value)}
          aria-pressed={o.value === value}
          className={`relative z-10 whitespace-nowrap rounded-md px-3 py-1.5 transition-colors ${o.value === value ? 'text-orange-600' : 'text-gray-500 hover:text-gray-800'}`}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

export default function AuthorStats() {
  const { data, loading, error } = useFetch(getMyStats);
  const [range, setRange] = useState(0);
  const [status, setStatus] = useState('all');
  const [category, setCategory] = useState('');
  const [sort, setSort] = useState('views');

  const posts = data?.posts || [];
  const categories = useMemo(() => {
    const map = new Map(posts.filter((p) => p.category).map((p) => [p.category._id, p.category]));
    return [...map.values()];
  }, [posts]);

  // Áp dụng bộ lọc → mọi thẻ, biểu đồ, danh sách đều tính trên tập này
  const filtered = useMemo(() => {
    const since = range ? Date.now() - range * 86400000 : 0;
    return posts.filter((p) => (status === 'all' || p.status === status)
      && (!category || p.category?._id === category)
      && new Date(p.createdAt).getTime() >= since);
  }, [posts, range, status, category]);

  const totals = useMemo(() => filtered.reduce((t, p) => ({
    published: t.published + (p.status === 'published' ? 1 : 0),
    drafts: t.drafts + (p.status === 'draft' ? 1 : 0),
    views: t.views + p.views,
    likes: t.likes + p.likes,
    comments: t.comments + p.comments,
  }), { published: 0, drafts: 0, views: 0, likes: 0, comments: 0 }), [filtered]);

  const sorted = useMemo(() => [...filtered].sort((a, b) => (
    sort === 'newest' ? new Date(b.createdAt) - new Date(a.createdAt) : b[sort] - a[sort]
  )), [filtered, sort]);

  const chartData = useMemo(() => [...filtered]
    .sort((a, b) => b.views - a.views)
    .slice(0, 6)
    .map((p) => ({ name: p.title.length > 34 ? `${p.title.slice(0, 34)}…` : p.title, views: p.views, color: p.category?.color || '#F97316' })), [filtered]);

  const listRef = useFlipList(sorted.map((p) => p._id).join());

  if (loading) return <Loader />;
  if (error) return <p className="text-red-500">{error}</p>;
  if (!posts.length) {
    return (
      <EmptyState title="Bạn chưa có bài viết nào" description="Viết bài đầu tiên để bắt đầu theo dõi thống kê.">
        <Link to="/admin/posts/new" className="font-semibold text-orange-600">Viết bài ngay →</Link>
      </EmptyState>
    );
  }

  return (
    <div className="space-y-6">
      {/* Bộ lọc */}
      <div className="flex flex-col gap-3 rounded-2xl bg-white p-4 ring-1 ring-gray-100 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-3">
          <Segmented label="Khoảng thời gian" options={RANGES} value={range} onChange={setRange} />
          <Segmented label="Trạng thái" options={STATUSES} value={status} onChange={setStatus} />
        </div>
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          aria-label="Danh mục"
          className="rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm outline-none focus:border-orange-400"
        >
          <option value="">Tất cả danh mục</option>
          {categories.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}
        </select>
      </div>

      {/* Thẻ thống kê: số chạy khi bộ lọc đổi */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <MetricCard index={0} title="Bài viết" value={totals.published + totals.drafts} note={`${totals.published} đã đăng · ${totals.drafts} nháp`} icon={FileText} tone="orange" />
        <MetricCard index={1} title="Lượt xem" value={totals.views} format={formatNumber} note="Tổng các bài đang lọc" icon={Eye} tone="violet" />
        <MetricCard index={2} title="Lượt thích" value={totals.likes} icon={Heart} tone="rose" />
        <MetricCard index={3} title="Bình luận" value={totals.comments} icon={MessageCircle} tone="blue" />
      </div>

      <div className="space-y-6">
        {/* Biểu đồ: cột co giãn mượt khi lọc */}
        <section className="animate-[rise-in_.5s_.25s_ease-out_both] rounded-2xl bg-white p-6 ring-1 ring-gray-100">
          <h2 className="font-bold text-gray-900">Lượt xem theo bài</h2>
          <p className="mt-1 text-xs text-gray-400">Top {chartData.length} bài trong bộ lọc</p>
          {chartData.length ? (
            <div className="mt-4" style={{ height: Math.max(160, chartData.length * 44) }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} layout="vertical" margin={{ left: 0, right: 16 }}>
                  <CartesianGrid strokeDasharray="3 4" stroke="#f0f1f4" horizontal={false} />
                  <XAxis type="number" tick={{ fontSize: 11, fill: '#9ca3af' }} axisLine={false} tickLine={false} tickFormatter={formatNumber} />
                  <YAxis type="category" dataKey="name" width={230} tick={{ fontSize: 12, fill: '#4b5563' }} axisLine={false} tickLine={false} />
                  <Tooltip cursor={{ fill: '#fff7ed' }} formatter={(v) => [v.toLocaleString('vi-VN'), 'Lượt xem']} contentStyle={{ borderRadius: 10, border: 'none', boxShadow: '0 8px 24px #0001' }} />
                  <Bar dataKey="views" radius={[0, 6, 6, 0]} barSize={20} animationDuration={700} animationEasing="ease-out">
                    {chartData.map((d) => <Cell key={d.name} fill={d.color} />)}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : <p className="py-16 text-center text-sm text-gray-400">Không có bài nào khớp bộ lọc</p>}
        </section>

        {/* Danh sách: các dòng trượt sang vị trí mới khi đổi sắp xếp / lọc */}
        <section className="animate-[rise-in_.5s_.3s_ease-out_both] rounded-2xl bg-white p-6 ring-1 ring-gray-100">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-bold text-gray-900">Bài viết của tôi</h2>
              <p className="mt-1 text-xs text-gray-400">{sorted.length} bài</p>
            </div>
            <Segmented label="Sắp xếp" options={SORTS} value={sort} onChange={setSort} />
          </div>
          {sorted.length ? (
            <ol ref={listRef} className="relative space-y-2">
              {sorted.map((p, i) => (
                <li key={p._id} data-flip-key={p._id} className="flex items-center gap-3 rounded-xl p-2 transition-colors hover:bg-orange-50/60">
                  <span className={`w-6 text-center text-sm font-bold tabular-nums ${i === 0 ? 'text-orange-500' : 'text-gray-300'}`}>{i + 1}</span>
                  <img src={p.coverImage || `https://picsum.photos/seed/${p.slug}/120/80`} alt="" className="h-11 w-16 shrink-0 rounded-lg object-cover" />
                  <div className="min-w-0 flex-1">
                    <Link to={p.status === 'published' ? `/blog/${p.slug}` : `/admin/posts/${p._id}/edit`} className="block truncate text-sm font-semibold text-gray-800 hover:text-orange-600">{p.title}</Link>
                    <p className="mt-0.5 flex items-center gap-2 text-xs text-gray-400">
                      <span style={{ color: p.category?.color }}>{p.category?.name}</span>
                      <span>·</span>
                      <span>{formatDate(p.createdAt)}</span>
                      {p.status === 'draft' && <span className="rounded bg-gray-100 px-1.5 py-0.5 text-[10px] font-semibold text-gray-500">Nháp</span>}
                    </p>
                  </div>
                  <div className="hidden items-center gap-4 text-xs tabular-nums text-gray-500 sm:flex">
                    <span className={`flex items-center gap-1 ${sort === 'views' ? 'font-bold text-gray-900' : ''}`}><Eye size={13} /> {formatNumber(p.views)}</span>
                    <span className={`flex items-center gap-1 ${sort === 'likes' ? 'font-bold text-gray-900' : ''}`}><Heart size={13} /> {p.likes}</span>
                    <span className={`flex items-center gap-1 ${sort === 'comments' ? 'font-bold text-gray-900' : ''}`}><MessageCircle size={13} /> {p.comments}</span>
                  </div>
                  <Link to={`/admin/posts/${p._id}/edit`} className="rounded-lg p-2 text-gray-400 hover:bg-blue-50 hover:text-blue-600" title="Sửa"><Pencil size={15} /></Link>
                </li>
              ))}
            </ol>
          ) : <p className="py-16 text-center text-sm text-gray-400">Không có bài nào khớp bộ lọc</p>}
        </section>
      </div>
    </div>
  );
}
