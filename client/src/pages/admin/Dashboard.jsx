import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { Eye, FileText, Flame, Inbox, MessageCircle, Plus, Users } from 'lucide-react';
import useAuth from '../../hooks/useAuth.js';
import useFetch from '../../hooks/useFetch.js';
import { getStats } from '../../services/statsService.js';
import { formatNumber } from '../../utils/formatDate.js';
import Loader from '../../components/common/Loader.jsx';
import PageHeader from '../../components/admin/PageHeader.jsx';
import MetricCard from '../../components/admin/MetricCard.jsx';
import AuthorStats from '../../components/admin/AuthorStats.jsx';

function ViewsChart({ data }) {
  const [days, setDays] = useState(7);
  const rows = data.slice(-days).map((d) => ({ ...d, label: d.date.slice(5).split('-').reverse().join('/') }));
  const total = rows.reduce((sum, d) => sum + d.views, 0);

  return (
    <section className="rounded-2xl bg-white p-6 ring-1 ring-gray-100">
      <div className="flex items-start justify-between">
        <div>
          <h2 className="font-bold text-gray-900">Lượt xem theo ngày</h2>
          <p className="mt-1 text-2xl font-extrabold">{total.toLocaleString('vi-VN')}</p>
        </div>
        <div className="flex rounded-lg bg-gray-100 p-1 text-xs font-semibold">
          {[7, 30].map((d) => (
            <button key={d} onClick={() => setDays(d)} className={`rounded-md px-3 py-1.5 ${days === d ? 'bg-white text-orange-600 shadow-sm' : 'text-gray-500'}`}>
              {d} ngày
            </button>
          ))}
        </div>
      </div>
      <div className="mt-6 h-72">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={rows} margin={{ left: -15, right: 8 }}>
            <defs>
              <linearGradient id="viewsFill" x1="0" x2="0" y1="0" y2="1">
                <stop offset="0%" stopColor="#F97316" stopOpacity={0.25} />
                <stop offset="100%" stopColor="#F97316" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 4" stroke="#f0f1f4" vertical={false} />
            <XAxis dataKey="label" tick={{ fontSize: 11, fill: '#9ca3af' }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fontSize: 11, fill: '#9ca3af' }} axisLine={false} tickLine={false} tickFormatter={formatNumber} />
            <Tooltip formatter={(v) => [v.toLocaleString('vi-VN'), 'Lượt xem']} contentStyle={{ borderRadius: 10, border: 'none', boxShadow: '0 8px 24px #0001' }} />
            <Area type="monotone" dataKey="views" stroke="#F97316" strokeWidth={2.5} fill="url(#viewsFill)" isAnimationActive={false} />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
}

function TopPosts({ posts }) {
  return (
    <section className="rounded-2xl bg-white p-6 ring-1 ring-gray-100">
      <h2 className="mb-4 flex items-center gap-2 font-bold text-gray-900"><Flame size={18} className="text-orange-500" /> Top 5 bài hot</h2>
      <ol className="space-y-3">
        {posts.map((post, i) => (
          <li key={post._id} className="flex items-center gap-3">
            <span className={`w-5 text-sm font-bold ${i === 0 ? 'text-orange-500' : 'text-gray-300'}`}>{String(i + 1).padStart(2, '0')}</span>
            <img src={post.coverImage} alt="" className="h-10 w-10 rounded-lg object-cover" />
            <div className="min-w-0 flex-1">
              <Link to={`/blog/${post.slug}`} target="_blank" className="block truncate text-sm font-semibold text-gray-800 hover:text-orange-600">{post.title}</Link>
              <span className="text-xs text-gray-400">{post.category?.name}</span>
            </div>
            <span className="text-sm font-bold text-gray-700">{formatNumber(post.views)}</span>
          </li>
        ))}
      </ol>
    </section>
  );
}

export default function Dashboard() {
  const { user, isAdmin } = useAuth();
  const { data, loading, error } = useFetch(() => (isAdmin ? getStats() : Promise.resolve(null)), [isAdmin]);
  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Chào buổi sáng' : hour < 18 ? 'Chào buổi chiều' : 'Chào buổi tối';

  return (
    <>
      <PageHeader title={`${greeting}, ${user.name} ✦`} description={isAdmin ? 'Cùng xem qua những gì đang diễn ra trên blog hôm nay.' : 'Hiệu quả các bài viết của bạn — dùng bộ lọc để xem theo thời gian, trạng thái, danh mục.'}>
        <Link to="/admin/posts/new" className="inline-flex items-center gap-2 rounded-lg bg-orange-500 px-4 py-2.5 text-sm font-semibold text-white shadow-sm shadow-orange-500/30 hover:bg-orange-600">
          <Plus size={17} /> Tạo bài viết mới
        </Link>
      </PageHeader>

      {!isAdmin && <AuthorStats />}
      {isAdmin && loading && <Loader />}
      {isAdmin && error && <p className="text-red-500">{error}</p>}
      {data && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            <MetricCard index={0} title="Tổng bài viết" value={data.totals.posts} note={`${data.totals.drafts} bản nháp`} icon={FileText} tone="orange" />
            <MetricCard index={1} title="Lượt xem" value={data.totals.views} format={formatNumber} note="Tất cả bài viết" icon={Eye} tone="violet" />
            <MetricCard index={2} title="Người đăng ký bản tin" value={data.totals.subscribers} icon={Users} tone="green" />
            <MetricCard index={3} title="Bình luận" value={data.totals.comments} note={`${data.totals.unreadContacts} liên hệ chưa đọc`} icon={MessageCircle} tone="blue" />
          </div>
          <div className="grid gap-6 xl:grid-cols-[1.6fr_1fr]">
            <ViewsChart data={data.viewsByDay} />
            <TopPosts posts={data.topPosts} />
          </div>
          {data.totals.unreadContacts > 0 && (
            <Link to="/admin/contacts" className="flex items-center gap-3 rounded-2xl bg-orange-50 p-4 text-sm font-medium text-orange-700 ring-1 ring-orange-100">
              <Inbox size={18} /> Bạn có {data.totals.unreadContacts} tin nhắn liên hệ chưa đọc
            </Link>
          )}
        </div>
      )}
    </>
  );
}
