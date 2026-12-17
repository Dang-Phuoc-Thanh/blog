import { Link } from 'react-router-dom';
import { ArrowRight, Clock, Flame } from 'lucide-react';
import useFetch from '../../hooks/useFetch.js';
import useDocumentMeta from '../../hooks/useDocumentMeta.js';
import { getFeaturedPosts, getPopularPosts, getPosts } from '../../services/postService.js';
import { getCategories } from '../../services/categoryService.js';
import PostCard from '../../components/post/PostCard.jsx';
import PostList from '../../components/post/PostList.jsx';
import Loader from '../../components/common/Loader.jsx';
import { formatDate } from '../../utils/formatDate.js';

function FeaturedBanner({ posts }) {
  if (!posts?.length) return null;
  const [main, ...others] = posts;
  return (
    <section className="grid gap-6 lg:grid-cols-[1.6fr_1fr]">
      <Link to={`/blog/${main.slug}`} className="group relative min-h-[380px] overflow-hidden rounded-3xl">
        <img src={main.coverImage} alt={main.title} className="absolute inset-0 h-full w-full object-cover transition duration-700 group-hover:scale-105" />
        <div className="absolute inset-0 bg-gradient-to-t from-gray-900/90 via-gray-900/30 to-transparent" />
        <div className="absolute bottom-0 p-6 sm:p-8">
          <span className="mb-3 inline-block rounded-full bg-orange-500 px-3 py-1 text-xs font-bold text-white">Nổi bật</span>
          <h1 className="max-w-2xl text-2xl font-extrabold leading-tight text-white sm:text-4xl">{main.title}</h1>
          <p className="mt-3 line-clamp-2 max-w-xl text-sm text-gray-200">{main.excerpt}</p>
          <p className="mt-4 flex items-center gap-3 text-xs text-gray-300">
            {main.author?.name} · {formatDate(main.createdAt)} · <Clock size={12} /> {main.readingTime} phút đọc
          </p>
        </div>
      </Link>
      <div className="flex flex-col gap-6">
        {others.slice(0, 2).map((post) => (
          <Link key={post._id} to={`/blog/${post.slug}`} className="group relative min-h-[178px] flex-1 overflow-hidden rounded-3xl">
            <img src={post.coverImage} alt={post.title} className="absolute inset-0 h-full w-full object-cover transition duration-700 group-hover:scale-105" />
            <div className="absolute inset-0 bg-gradient-to-t from-gray-900/90 to-transparent" />
            <h2 className="absolute bottom-0 p-5 text-lg font-bold leading-snug text-white">{post.title}</h2>
          </Link>
        ))}
      </div>
    </section>
  );
}

function SectionTitle({ title, to, icon }) {
  return (
    <div className="mb-6 flex items-center justify-between">
      <h2 className="flex items-center gap-2 text-2xl font-extrabold tracking-tight text-gray-900">{icon}{title}</h2>
      {to && <Link to={to} className="flex items-center gap-1 text-sm font-semibold text-orange-600 hover:gap-2">Xem tất cả <ArrowRight size={16} /></Link>}
    </div>
  );
}

export default function Home() {
  useDocumentMeta({ title: 'Blog Marketing Sản Phẩm', description: 'Kiến thức marketing, case study và review chiến dịch quảng bá sản phẩm.' });
  const featured = useFetch(getFeaturedPosts);
  const latest = useFetch(() => getPosts({ limit: 6, sort: 'newest' }));
  const popular = useFetch(getPopularPosts);
  const categories = useFetch(getCategories);

  return (
    <div className="mx-auto max-w-7xl space-y-16 px-4 py-8 sm:px-6">
      {featured.loading ? <Loader /> : <FeaturedBanner posts={featured.data} />}

      <div className="grid gap-10 lg:grid-cols-[1fr_320px]">
        <section>
          <SectionTitle title="Bài mới nhất" to="/blog" />
          <PostList posts={latest.data?.posts} loading={latest.loading} error={latest.error} />
        </section>
        <aside className="space-y-6">
          <div className="rounded-2xl bg-white p-5 ring-1 ring-gray-100">
            <h3 className="mb-4 flex items-center gap-2 font-bold text-gray-900"><Flame size={18} className="text-orange-500" /> Xem nhiều nhất</h3>
            <div className="space-y-4">
              {popular.data?.map((post, i) => (
                <div key={post._id} className="flex items-start gap-3">
                  <span className="w-6 text-2xl font-extrabold text-orange-200">{i + 1}</span>
                  <PostCard post={post} variant="row" />
                </div>
              ))}
            </div>
          </div>
        </aside>
      </div>

      <section>
        <SectionTitle title="Khám phá theo chuyên đề" />
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {categories.data?.map((c) => (
            <Link key={c._id} to={`/category/${c.slug}`} className="group rounded-2xl bg-white p-5 ring-1 ring-gray-100 transition hover:-translate-y-1 hover:shadow-md">
              <span className="mb-3 block h-1.5 w-10 rounded-full" style={{ background: c.color }} />
              <h3 className="font-bold text-gray-900 group-hover:text-orange-600">{c.name}</h3>
              <p className="mt-1 line-clamp-2 text-xs text-gray-500">{c.description}</p>
              <p className="mt-3 text-xs font-semibold text-gray-400">{c.postCount ?? 0} bài viết</p>
            </Link>
          ))}
        </div>
      </section>

    </div>
  );
}
