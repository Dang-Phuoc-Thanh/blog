import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Clock, Eye, Heart, Trash2 } from 'lucide-react';
import useFetch from '../../hooks/useFetch.js';
import useAuth from '../../hooks/useAuth.js';
import useDocumentMeta from '../../hooks/useDocumentMeta.js';
import { getPostBySlug, recordView, toggleLike } from '../../services/postService.js';
import { addComment, deleteComment, getCommentsByPost } from '../../services/commentService.js';
import { buildToc } from '../../utils/toc.js';
import { formatDate, formatNumber } from '../../utils/formatDate.js';
import CategoryBadge from '../../components/post/CategoryBadge.jsx';
import ShareButtons from '../../components/post/ShareButtons.jsx';
import TableOfContents from '../../components/post/TableOfContents.jsx';
import CTABox from '../../components/post/CTABox.jsx';
import PostCard from '../../components/post/PostCard.jsx';
import NewsletterForm from '../../components/widgets/NewsletterForm.jsx';
import Loader from '../../components/common/Loader.jsx';
import Button from '../../components/common/Button.jsx';
import NotFound from './NotFound.jsx';

function LikeButton({ post }) {
  const { user } = useAuth();
  const [likes, setLikes] = useState(post.likes.length);
  const [liked, setLiked] = useState(!!user && post.likes.includes(user._id));

  const handleLike = async () => {
    if (!user) return toast.error('Vui lòng đăng nhập để thả tim');
    try {
      const res = await toggleLike(post._id);
      setLikes(res.likes);
      setLiked(res.liked);
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <button onClick={handleLike} className={`flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold transition ${liked ? 'bg-red-50 text-red-500' : 'bg-gray-100 text-gray-600 hover:bg-red-50 hover:text-red-500'}`}>
      <Heart size={16} fill={liked ? 'currentColor' : 'none'} /> {likes}
    </button>
  );
}

function CommentSection({ postId }) {
  const { user, isAdmin } = useAuth();
  const { data: comments, setData, loading } = useFetch(() => getCommentsByPost(postId), [postId]);
  const [content, setContent] = useState('');
  const [sending, setSending] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!content.trim()) return;
    setSending(true);
    try {
      const comment = await addComment(postId, content.trim());
      setData([...(comments || []), comment]);
      setContent('');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSending(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Xoá bình luận này?')) return;
    try {
      await deleteComment(id);
      setData(comments.filter((c) => c._id !== id));
      toast.success('Đã xoá bình luận');
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <section className="mt-12" id="binh-luan">
      <h2 className="mb-6 text-xl font-bold text-gray-900">Bình luận ({comments?.length || 0})</h2>
      {user ? (
        <form onSubmit={handleSubmit} className="mb-8">
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            rows={3}
            placeholder="Chia sẻ suy nghĩ của bạn..."
            className="w-full rounded-xl border border-gray-200 p-4 text-sm outline-none focus:border-orange-400 focus:ring-4 focus:ring-orange-100"
          />
          <Button className="mt-2" loading={sending}>Gửi bình luận</Button>
        </form>
      ) : (
        <p className="mb-8 rounded-xl bg-gray-100 p-4 text-sm text-gray-600">
          <Link to="/login" className="font-semibold text-orange-600">Đăng nhập</Link> để tham gia bình luận.
        </p>
      )}
      {loading ? <Loader /> : (
        <ul className="space-y-5">
          {comments?.map((c) => (
            <li key={c._id} className="flex gap-3">
              <img src={c.user?.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(c.user?.name || 'U')}`} alt="" className="h-10 w-10 rounded-full" />
              <div className="group flex-1 rounded-xl bg-white p-4 ring-1 ring-gray-100">
                <div className="flex items-start justify-between gap-2">
                  <p className="text-sm font-semibold">{c.user?.name} <span className="ml-2 text-xs font-normal text-gray-400">{formatDate(c.createdAt)}</span></p>
                  {/* Chủ bình luận hoặc admin mới thấy nút xoá */}
                  {user && (isAdmin || c.user?._id === user._id) && (
                    <button onClick={() => handleDelete(c._id)} className="rounded-md p-1 text-gray-300 transition hover:bg-red-50 hover:text-red-500" title="Xoá bình luận" aria-label="Xoá bình luận">
                      <Trash2 size={14} />
                    </button>
                  )}
                </div>
                <p className="mt-1 text-sm text-gray-700">{c.content}</p>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

export default function PostDetail() {
  const { slug } = useParams();
  const { data, loading, error } = useFetch(() => getPostBySlug(slug), [slug]);
  const post = data?.post;
  const toc = useMemo(() => buildToc(post?.content), [post?.content]);

  // Tính 1 lượt xem cho bài đã đăng (mỗi phiên 1 lần, xem services/postService.js)
  useEffect(() => {
    if (post?.status === 'published') recordView(post._id);
  }, [post?._id, post?.status]);

  useDocumentMeta({
    title: post?.seo?.metaTitle || post?.title,
    description: post?.seo?.metaDesc || post?.excerpt,
    image: post?.seo?.ogImage || post?.coverImage,
  });

  if (loading) return <Loader fullScreen />;
  if (error || !post) return <NotFound />;

  return (
    <article className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <header className="mx-auto max-w-3xl text-center">
        <CategoryBadge category={post.category} />
        <h1 className="mt-4 text-3xl font-extrabold leading-tight tracking-tight text-gray-900 sm:text-5xl">{post.title}</h1>
        <p className="mt-4 text-lg text-gray-500">{post.excerpt}</p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-4 text-sm text-gray-500">
          <Link to={`/author/${post.author?.username}`} className="flex items-center gap-2 font-semibold text-gray-800 hover:text-orange-600">
            <img src={post.author?.avatar} alt="" className="h-8 w-8 rounded-full" /> {post.author?.name}
          </Link>
          <span>{formatDate(post.createdAt)}</span>
          <span className="flex items-center gap-1"><Clock size={14} /> {post.readingTime} phút đọc</span>
          <span className="flex items-center gap-1"><Eye size={14} /> {formatNumber(post.views)}</span>
        </div>
      </header>

      <img src={post.coverImage} alt={post.title} className="mx-auto mt-10 aspect-[2/1] w-full max-w-5xl rounded-3xl object-cover" />

      <div className="mx-auto mt-12 grid max-w-6xl gap-10 lg:grid-cols-[1fr_260px]">
        <div className="min-w-0">
          <div className="post-content prose prose-lg max-w-none prose-headings:font-extrabold prose-a:text-orange-600" dangerouslySetInnerHTML={{ __html: toc.html }} />

          <div className="mt-8 flex flex-wrap gap-2">
            {post.tags.map((t) => <Link key={t} to={`/blog?tag=${t}`} className="rounded-full bg-gray-100 px-3 py-1 text-xs font-medium text-gray-600 hover:bg-orange-50 hover:text-orange-600">#{t}</Link>)}
          </div>

          <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-y border-gray-100 py-5">
            <LikeButton key={post._id} post={post} />
            <ShareButtons title={post.title} />
          </div>

          <div className="mt-10 space-y-6">
            <CTABox cta={post.cta} />
            <NewsletterForm />
          </div>

          <CommentSection postId={post._id} />
        </div>

        <aside className="space-y-6 lg:sticky lg:top-24 lg:self-start">
          <TableOfContents headings={toc.headings} />
        </aside>
      </div>

      {data.related?.length > 0 && (
        <section className="mx-auto mt-16 max-w-6xl">
          <h2 className="mb-6 text-2xl font-extrabold text-gray-900">Bài viết liên quan</h2>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {data.related.map((p) => <PostCard key={p._id} post={p} />)}
          </div>
        </section>
      )}
    </article>
  );
}
