import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { AlertTriangle, ArrowLeft, Clock, Eye, ImageOff, PenLine, RefreshCw, Search, Sparkles } from 'lucide-react';
import useFetch from '../../hooks/useFetch.js';
import useAuth from '../../hooks/useAuth.js';
import { generateAiPost, regenerateAiCover } from '../../services/aiService.js';
import { createPost } from '../../services/postService.js';
import { getCategories } from '../../services/categoryService.js';
import { buildToc } from '../../utils/toc.js';
import { readingTime } from '../../utils/readingTime.js';
import PageHeader from '../../components/admin/PageHeader.jsx';
import CTABox from '../../components/post/CTABox.jsx';
import Input from '../../components/common/Input.jsx';
import Button from '../../components/common/Button.jsx';

const HOOKS = [
  { value: 'question', label: 'Câu hỏi gợi tò mò' },
  { value: 'statistic', label: 'Số liệu gây bất ngờ' },
  { value: 'story', label: 'Câu chuyện thực tế' },
  { value: 'pain', label: 'Chạm nỗi đau khách hàng' },
  { value: 'contrarian', label: 'Quan điểm ngược số đông' },
  { value: 'promise', label: 'Hứa hẹn lợi ích rõ ràng' },
];

const IMAGE_STYLES = [
  { value: 'photo', label: 'Ảnh chụp thực tế', hint: 'Chân thực, kiểu báo chí' },
  { value: 'illustration', label: 'Minh hoạ phẳng', hint: 'Vector, tông cam – xám' },
  { value: '3d', label: 'Hình 3D', hint: 'Khối 3D, ánh sáng mềm' },
  { value: 'minimal', label: 'Tối giản', hint: 'Hình khối, nhiều khoảng trống' },
  { value: 'none', label: 'Không cần ảnh', hint: 'Tự tải ảnh lên sau' },
];

const LENGTHS = [
  { value: 'short', label: 'Ngắn', hint: '~600 từ' },
  { value: 'medium', label: 'Vừa', hint: '~1000 từ' },
  { value: 'long', label: 'Dài', hint: '~1500 từ' },
];

const STEPS = ['Đang tìm thông tin mới trên web...', 'Đang lên dàn ý và viết bài...', 'Đang tạo ảnh bìa...', 'Sắp xong, đang hoàn thiện...'];

const initialRequest = {
  topic: '',
  category: '',
  hooks: ['question'],
  customHook: '',
  tone: 'friendly',
  length: 'medium',
  imageStyle: 'photo',
  useSearch: true,
};

function Panel({ title, children }) {
  return (
    <section className="space-y-4 rounded-2xl bg-white p-5 ring-1 ring-gray-100">
      <h2 className="font-bold text-gray-900">{title}</h2>
      {children}
    </section>
  );
}

function Chip({ active, onClick, children, hint }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`rounded-xl border px-3.5 py-2.5 text-left text-sm transition ${active ? 'border-orange-400 bg-orange-50 text-orange-700 ring-2 ring-orange-100' : 'border-gray-200 text-gray-700 hover:border-orange-300'}`}
    >
      <span className="block font-semibold">{children}</span>
      {hint && <span className="block text-xs text-gray-400">{hint}</span>}
    </button>
  );
}

// Màn hình chờ: AI mất khoảng 20–60 giây, đổi dòng trạng thái theo thời gian cho người dùng biết đang chạy
function Generating({ useSearch, imageStyle }) {
  const steps = STEPS.filter((s, i) => (i !== 0 || useSearch) && (i !== 2 || imageStyle !== 'none'));
  const [seconds, setSeconds] = useState(0);
  useEffect(() => {
    const timer = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(timer);
  }, []);
  const current = Math.min(Math.floor(seconds / 12), steps.length - 1);

  return (
    <div className="mx-auto max-w-lg rounded-2xl bg-white p-10 text-center ring-1 ring-gray-100">
      <Sparkles className="mx-auto h-10 w-10 text-orange-500 motion-safe:animate-pulse" />
      <p className="mt-4 text-lg font-bold text-gray-900">AI đang viết bài cho bạn</p>
      <ul className="mt-6 space-y-2 text-left text-sm">
        {steps.map((s, i) => (
          <li key={s} className={`flex items-center gap-2 ${i < current ? 'text-gray-400 line-through' : i === current ? 'font-semibold text-orange-600' : 'text-gray-400'}`}>
            {i === current
              ? <span className="h-4 w-4 shrink-0 rounded-full border-2 border-orange-500 border-t-transparent motion-safe:animate-spin" />
              : <span className={`h-2 w-2 shrink-0 rounded-full ${i < current ? 'bg-gray-300' : 'bg-gray-200'}`} />}
            {s}
          </li>
        ))}
      </ul>
      <p className="mt-6 text-xs text-gray-400">Đã chạy {seconds} giây · thường mất 20–60 giây, vui lòng không đóng trang</p>
    </div>
  );
}

export default function AiWriter() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { data: categories } = useFetch(getCategories);
  const [request, setRequest] = useState(initialRequest);
  const [step, setStep] = useState('form'); // form | generating | preview
  const [result, setResult] = useState(null);
  const [coverStyle, setCoverStyle] = useState('photo');
  const [coverLoading, setCoverLoading] = useState(false);
  const [saving, setSaving] = useState('');

  const set = (field, value) => setRequest((r) => ({ ...r, [field]: value }));
  const toggleHook = (value) => set('hooks', request.hooks.includes(value) ? request.hooks.filter((h) => h !== value) : [...request.hooks, value]);

  const post = result?.post;
  const category = categories?.find((c) => c._id === post?.category);
  const toc = useMemo(() => buildToc(post?.content), [post?.content]);

  const generate = async (e) => {
    e?.preventDefault();
    if (request.topic.trim().length < 5) return toast.error('Hãy mô tả chủ đề rõ hơn (ít nhất 5 ký tự)');
    if (!request.category) return toast.error('Vui lòng chọn danh mục');
    setStep('generating');
    try {
      const data = await generateAiPost({ ...request, topic: request.topic.trim(), customHook: request.customHook.trim() });
      setResult(data);
      setCoverStyle(request.imageStyle === 'none' ? 'photo' : request.imageStyle);
      setStep('preview');
      window.scrollTo({ top: 0 });
    } catch (err) {
      toast.error(err.message);
      setStep(result ? 'preview' : 'form');
    }
  };

  const changeCover = async () => {
    setCoverLoading(true);
    try {
      const { coverImage } = await regenerateAiCover({ prompt: result.imagePrompt, imageStyle: coverStyle });
      setResult((r) => ({ ...r, post: { ...r.post, coverImage } }));
    } catch (err) {
      toast.error(err.message);
    } finally {
      setCoverLoading(false);
    }
  };

  const save = async (status) => {
    setSaving(status);
    try {
      await createPost({ ...post, status });
      toast.success(status === 'published' ? 'Đã đăng bài viết' : 'Đã lưu bản nháp');
      navigate('/admin/posts');
    } catch (err) {
      toast.error(err.message);
      setSaving('');
    }
  };

  // Mở bài trong trình soạn thảo để sửa kỹ trước khi đăng
  const openInEditor = () => navigate('/admin/posts/new', { state: { draft: post } });

  if (step === 'generating') {
    return (
      <>
        <PageHeader title="Viết bài bằng AI" description="Tìm thông tin → viết bài → tạo ảnh bìa → bạn xem trước rồi mới đăng." />
        <Generating useSearch={request.useSearch} imageStyle={request.imageStyle} />
      </>
    );
  }

  if (step === 'preview' && post) {
    return (
      <>
        <PageHeader title="Xem trước bài viết" description="Bài chưa được đăng. Kiểm tra nội dung, số liệu rồi chọn đăng, lưu nháp hoặc chỉnh sửa.">
          <Button variant="ghost" onClick={() => setStep('form')}><ArrowLeft size={16} /> Sửa yêu cầu</Button>
          <Button variant="secondary" onClick={generate}><RefreshCw size={16} /> Viết lại</Button>
        </PageHeader>

        {result.warnings?.length > 0 && (
          <div className="mb-6 space-y-1 rounded-xl bg-amber-50 p-4 text-sm text-amber-800 ring-1 ring-amber-200">
            {result.warnings.map((w) => <p key={w} className="flex gap-2"><AlertTriangle size={16} className="mt-0.5 shrink-0" /> {w}</p>)}
          </div>
        )}

        <div className="rounded-2xl bg-white p-5 ring-1 ring-gray-100 sm:p-10">
          <p className="mx-auto mb-6 flex w-fit items-center gap-2 rounded-full bg-orange-50 px-3 py-1 text-xs font-semibold text-orange-600">
            <Eye size={14} /> Bản xem trước: bài sẽ hiển thị cho người đọc như bên dưới
          </p>
          <header className="mx-auto max-w-3xl text-center">
            {category && (
              <span className="inline-block rounded-full px-2.5 py-1 text-xs font-semibold" style={{ color: category.color, background: `${category.color}1a` }}>{category.name}</span>
            )}
            <h1 className="mt-4 text-3xl font-extrabold leading-tight tracking-tight text-gray-900 sm:text-4xl">{post.title}</h1>
            <p className="mt-4 text-lg text-gray-500">{post.excerpt}</p>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-4 text-sm text-gray-500">
              <span className="flex items-center gap-2 font-semibold text-gray-800">
                {user?.avatar && <img src={user.avatar} alt="" className="h-8 w-8 rounded-full" />} {user?.name}
              </span>
              <span className="flex items-center gap-1"><Clock size={14} /> {readingTime(post.content)} phút đọc</span>
            </div>
          </header>

          <div className="mx-auto mt-8 max-w-4xl">
            {post.coverImage
              ? <img src={post.coverImage} alt={post.title} className={`aspect-[2/1] w-full rounded-3xl object-cover transition ${coverLoading ? 'opacity-40' : ''}`} />
              : <div className="grid aspect-[2/1] place-items-center rounded-3xl bg-gray-100 text-gray-400"><span className="flex flex-col items-center gap-2"><ImageOff size={32} /> Chưa có ảnh bìa</span></div>}
            <div className="mt-3 flex flex-wrap items-center justify-end gap-2">
              <select value={coverStyle} onChange={(e) => setCoverStyle(e.target.value)} className="rounded-lg border border-gray-200 px-3 py-2 text-sm outline-none focus:border-orange-400" aria-label="Loại hình ảnh">
                {IMAGE_STYLES.filter((s) => s.value !== 'none').map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
              </select>
              <Button variant="secondary" loading={coverLoading} onClick={changeCover}><RefreshCw size={15} /> Tạo ảnh khác</Button>
            </div>
          </div>

          <div className="post-content prose prose-lg mx-auto mt-10 max-w-3xl prose-headings:font-extrabold prose-a:text-orange-600" dangerouslySetInnerHTML={{ __html: toc.html }} />

          <div className="mx-auto mt-8 max-w-3xl space-y-8">
            <div className="flex flex-wrap gap-2">
              {post.tags.map((t) => <span key={t} className="rounded-full bg-gray-100 px-3 py-1 text-xs font-medium text-gray-600">#{t}</span>)}
            </div>
            <CTABox cta={post.cta} />
            <div className="rounded-xl border border-gray-100 p-4">
              <p className="text-xs text-gray-400">Xem trước trên Google</p>
              <p className="mt-1 truncate text-lg text-blue-700">{post.seo.metaTitle || post.title}</p>
              <p className="text-xs text-emerald-700">marketpulse.vn/blog/{post.slug}</p>
              <p className="line-clamp-2 text-sm text-gray-600">{post.seo.metaDesc || post.excerpt}</p>
            </div>
          </div>
        </div>

        {/* Thanh hành động luôn nằm dưới cùng màn hình */}
        <div className="sticky bottom-0 -mx-4 mt-6 flex flex-wrap items-center justify-end gap-2 border-t border-gray-100 bg-white/90 px-4 py-3 backdrop-blur sm:mx-0 sm:rounded-2xl sm:border sm:shadow-lg">
          <p className="mr-auto hidden text-sm text-gray-500 md:block">Hãy kiểm tra lại số liệu trước khi đăng.</p>
          <Button variant="secondary" onClick={openInEditor}><PenLine size={16} /> Chỉnh sửa chi tiết</Button>
          <Button variant="secondary" loading={saving === 'draft'} disabled={Boolean(saving)} onClick={() => save('draft')}>Lưu nháp</Button>
          <Button loading={saving === 'published'} disabled={Boolean(saving)} onClick={() => save('published')}>Đăng bài</Button>
        </div>
      </>
    );
  }

  return (
    <>
      <PageHeader title="Viết bài bằng AI" description="Nhập chủ đề, chọn kiểu mở bài và ảnh bìa. Bạn sẽ được xem trước bài trước khi đăng." />
      <form onSubmit={generate} className="grid gap-6 xl:grid-cols-[1fr_340px]">
        <div className="space-y-6">
          <Panel title="1. Chủ đề muốn viết">
            <Input
              as="textarea"
              rows={3}
              value={request.topic}
              onChange={(e) => set('topic', e.target.value)}
              maxLength={300}
              placeholder="VD: Cách chạy quảng cáo TikTok cho shop thời trang mới mở với ngân sách 5 triệu/tháng"
            />
            <p className="-mt-2 text-xs text-gray-400">Càng cụ thể (đối tượng, ngân sách, ngành hàng...) bài càng sát nhu cầu. {request.topic.length}/300</p>
            <Input label="Danh mục" as="select" value={request.category} onChange={(e) => set('category', e.target.value)}>
              <option value="">-- Chọn danh mục --</option>
              {categories?.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}
            </Input>
          </Panel>

          <Panel title="2. Hook mở bài (chọn một hoặc nhiều)">
            <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
              {HOOKS.map((h) => <Chip key={h.value} active={request.hooks.includes(h.value)} onClick={() => toggleHook(h.value)}>{h.label}</Chip>)}
            </div>
            <Input
              label="Hook riêng của bạn (tuỳ chọn)"
              value={request.customHook}
              onChange={(e) => set('customHook', e.target.value)}
              maxLength={300}
              placeholder='VD: "90% shop mới chạy TikTok Ads lỗ ngay tháng đầu, vì sao?"'
            />
          </Panel>

          <Panel title="3. Loại hình ảnh bìa">
            <div className="grid gap-2 sm:grid-cols-3 lg:grid-cols-5">
              {IMAGE_STYLES.map((s) => <Chip key={s.value} active={request.imageStyle === s.value} hint={s.hint} onClick={() => set('imageStyle', s.value)}>{s.label}</Chip>)}
            </div>
          </Panel>
        </div>

        <div className="space-y-6">
          <Panel title="Tuỳ chọn">
            <Input label="Giọng văn" as="select" value={request.tone} onChange={(e) => set('tone', e.target.value)}>
              <option value="friendly">Thân thiện, dễ hiểu</option>
              <option value="expert">Chuyên gia, phân tích sâu</option>
              <option value="inspiring">Truyền cảm hứng</option>
            </Input>
            <div>
              <span className="mb-1.5 block text-sm font-medium text-gray-700">Độ dài</span>
              <div className="grid grid-cols-3 gap-2">
                {LENGTHS.map((l) => <Chip key={l.value} active={request.length === l.value} hint={l.hint} onClick={() => set('length', l.value)}>{l.label}</Chip>)}
              </div>
            </div>
            <label className="flex items-start gap-3 text-sm text-gray-700">
              <input type="checkbox" checked={request.useSearch} onChange={(e) => set('useSearch', e.target.checked)} className="mt-0.5 h-4 w-4 accent-orange-500" />
              <span><span className="flex items-center gap-1 font-medium"><Search size={14} /> Tìm thông tin mới trên web</span>
                <span className="text-xs text-gray-400">Lấy số liệu, xu hướng thực tế và ghi nguồn tham khảo cuối bài</span></span>
            </label>
          </Panel>

          <Button className="w-full py-3 text-base"><Sparkles size={18} /> Tạo bài viết</Button>
          <p className="text-center text-xs text-gray-400">Bài chỉ được đăng khi bạn bấm "Đăng bài" ở bước xem trước.</p>
        </div>
      </form>
    </>
  );
}
