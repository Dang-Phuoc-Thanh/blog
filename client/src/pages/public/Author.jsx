import { useState } from 'react';
import { useParams } from 'react-router-dom';
import useFetch from '../../hooks/useFetch.js';
import useDocumentMeta from '../../hooks/useDocumentMeta.js';
import { getAuthor } from '../../services/userService.js';
import { getPosts } from '../../services/postService.js';
import PostList from '../../components/post/PostList.jsx';
import Pagination from '../../components/common/Pagination.jsx';
import Loader from '../../components/common/Loader.jsx';
import NotFound from './NotFound.jsx';

function AuthorPosts({ authorId }) {
  const [page, setPage] = useState(1);
  const { data, loading, error } = useFetch(() => getPosts({ author: authorId, page, limit: 6 }), [authorId, page]);
  return (
    <>
      <h2 className="mb-6 text-xl font-bold text-gray-900">Bài viết ({data?.total ?? 0})</h2>
      <PostList posts={data?.posts} loading={loading} error={error} emptyText="Tác giả chưa có bài viết" />
      <Pagination page={page} totalPages={data?.totalPages} onChange={setPage} />
    </>
  );
}

export default function Author() {
  const { username } = useParams();
  const { data: author, loading, error } = useFetch(() => getAuthor(username), [username]);
  useDocumentMeta({ title: author?.name, description: author?.bio });

  if (loading) return <Loader fullScreen />;
  if (error || !author) return <NotFound />;

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <div className="mb-12 flex flex-col items-center gap-6 rounded-3xl bg-white p-8 text-center ring-1 ring-gray-100 sm:flex-row sm:text-left">
        <img src={author.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(author.name)}`} alt={author.name} className="h-24 w-24 rounded-full object-cover ring-4 ring-orange-100" />
        <div>
          <p className="text-sm font-semibold text-orange-500">Tác giả</p>
          <h1 className="text-3xl font-extrabold text-gray-900">{author.name}</h1>
          <p className="text-sm text-gray-400">@{author.username}</p>
          <p className="mt-3 max-w-2xl text-gray-600">{author.bio || 'Chưa có giới thiệu.'}</p>
        </div>
      </div>
      <AuthorPosts authorId={author._id} />
    </div>
  );
}
