import { useEffect, useMemo, useRef, useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import ReactQuill from 'react-quill-new';
import 'react-quill-new/dist/quill.snow.css';
import toast from 'react-hot-toast';
import { ImagePlus } from 'lucide-react';
import useFetch from '../../hooks/useFetch.js';
import { createPost, getPostById, updatePost } from '../../services/postService.js';
import { getCategories } from '../../services/categoryService.js';
import { uploadImage } from '../../services/uploadService.js';
import { slugify } from '../../utils/slugify.js';
import PageHeader from '../../components/admin/PageHeader.jsx';
import Input from '../../components/common/Input.jsx';
import Button from '../../components/common/Button.jsx';
import Loader from '../../components/common/Loader.jsx';

const emptyPost = {
  title: '',
  slug: '',
  excerpt: '',
  content: '',
  coverImage: '',
  category: '',
  tags: '',
  featured: false,
  seo: { metaTitle: '', metaDesc: '', ogImage: '' },
  cta: { text: '', link: '' },
};

const toolbar = [
  [{ header: [2, 3, false] }],
  ['bold', 'italic', 'underline', 'blockquote'],
  [{ list: 'ordered' }, { list: 'bullet' }],
  ['link', 'image'],
  ['clean'],
];

function Panel({ title, children }) {
  return (
    <section className="space-y-4 rounded-2xl bg-white p-5 ring-1 ring-gray-100">
      <h2 className="font-bold text-gray-900">{title}</h2>
      {children}
    </section>
  );
}

export default function PostEditor() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const { data: categories } = useFetch(getCategories);
  // Bản nháp chuyển từ trang "Viết bài bằng AI" (chưa lưu CSDL) → điền sẵn vào form
  const draft = useLocation().state?.draft;
  const [form, setForm] = useState(() => (isEdit || !draft ? emptyPost : {
    ...emptyPost,
    ...draft,
    tags: (draft.tags || []).join(', '),
    seo: { ...emptyPost.seo, ...draft.seo },
    cta: { ...emptyPost.cta, ...draft.cta },
  }));
  const [slugTouched, setSlugTouched] = useState(Boolean(draft));
  const [loading, setLoading] = useState(isEdit);
  const [saving, setSaving] = useState('');
  const quillRef = useRef(null);

  // Nút "chèn ảnh" của trình soạn thảo: upload lên server rồi chèn URL,
  // thay vì mặc định của Quill là nhúng cả file ảnh (base64) vào nội dung bài.
  // useMemo + [] để modules không đổi giữa các lần render (đổi là Quill bị dựng lại, mất con trỏ).
  const modules = useMemo(() => ({
    toolbar: {
      container: toolbar,
      handlers: {
        image() {
          const input = document.createElement('input');
          input.type = 'file';
          input.accept = 'image/*';
          input.onchange = async () => {
            const file = input.files?.[0];
            if (!file) return;
            if (file.size > 3 * 1024 * 1024) return toast.error('Ảnh tối đa 3MB');
            const loading = toast.loading('Đang tải ảnh lên...');
            try {
              const url = await uploadImage(file);
              const editor = quillRef.current.getEditor();
              const range = editor.getSelection(true);
              editor.insertEmbed(range.index, 'image', url, 'user');
              editor.setSelection(range.index + 1);
            } catch (err) {
              toast.error(err.message);
            } finally {
              toast.dismiss(loading);
            }
          };
          input.click();
        },
      },
    },
  }), []);

  // Chế độ sửa: tải bài cũ vào form
  useEffect(() => {
    if (!isEdit) return;
    getPostById(id)
      .then((post) => {
        setForm({
          ...emptyPost,
          ...post,
          category: post.category?._id || '',
          tags: post.tags.join(', '),
          seo: { ...emptyPost.seo, ...post.seo },
          cta: { ...emptyPost.cta, ...post.cta },
        });
        setSlugTouched(true);
      })
      .catch((err) => toast.error(err.message))
      .finally(() => setLoading(false));
  }, [id, isEdit]);

  const set = (field, value) => setForm((f) => ({ ...f, [field]: value }));
  const setNested = (group, field, value) => setForm((f) => ({ ...f, [group]: { ...f[group], [field]: value } }));

  const handleTitle = (value) => {
    setForm((f) => ({ ...f, title: value, slug: slugTouched ? f.slug : slugify(value) }));
  };

  const handleCover = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 3 * 1024 * 1024) return toast.error('Ảnh bìa tối đa 3MB');
    try {
      set('coverImage', await uploadImage(file));
    } catch (err) {
      toast.error(err.message);
    }
  };

  const save = async (status) => {
    if (!form.title.trim()) return toast.error('Vui lòng nhập tiêu đề');
    if (!form.category) return toast.error('Vui lòng chọn danh mục');
    if (status === 'published' && form.content.replace(/<[^>]+>/g, '').trim().length < 50) {
      return toast.error('Nội dung quá ngắn để đăng (tối thiểu 50 ký tự)');
    }
    setSaving(status);
    const { _id, author, views, likes, createdAt, updatedAt, readingTime, ...rest } = form;
    const payload = {
      ...rest,
      slug: form.slug || slugify(form.title),
      tags: form.tags.split(',').map((t) => slugify(t)).filter(Boolean),
      status,
    };
    try {
      if (isEdit) await updatePost(id, payload);
      else await createPost(payload);
      toast.success(status === 'published' ? 'Đã đăng bài viết' : 'Đã lưu bản nháp');
      navigate('/admin/posts');
    } catch (err) {
      toast.error(err.message);
      setSaving('');
    }
  };

  if (loading) return <Loader />;

  return (
    <>
      <PageHeader title={isEdit ? 'Sửa bài viết' : 'Viết bài mới'} description="Nội dung, SEO và khối kêu gọi hành động (CTA).">
        <Button variant="secondary" loading={saving === 'draft'} onClick={() => save('draft')}>Lưu nháp</Button>
        <Button loading={saving === 'published'} onClick={() => save('published')}>{isEdit && form.status === 'published' ? 'Cập nhật' : 'Đăng bài'}</Button>
      </PageHeader>

      <div className="grid gap-6 xl:grid-cols-[1fr_340px]">
        <div className="space-y-6">
          <Panel title="Nội dung">
            <Input label="Tiêu đề" value={form.title} onChange={(e) => handleTitle(e.target.value)} placeholder="Tiêu đề hấp dẫn cho bài viết" />
            <Input label="Đường dẫn (slug)" value={form.slug} onChange={(e) => { setSlugTouched(true); set('slug', slugify(e.target.value)); }} />
            <p className="-mt-2 text-xs text-gray-400">/blog/{form.slug || 'duong-dan-bai-viet'}</p>
            <Input label="Mô tả ngắn (excerpt)" as="textarea" rows={2} value={form.excerpt} onChange={(e) => set('excerpt', e.target.value)} />
            <div>
              <span className="mb-1.5 block text-sm font-medium text-gray-700">Nội dung bài viết <span className="font-normal text-gray-400">(dùng Heading 2/3 để tạo mục lục)</span></span>
              <ReactQuill ref={quillRef} theme="snow" value={form.content} onChange={(value) => set('content', value)} modules={modules} />
            </div>
          </Panel>

          <Panel title="SEO & chia sẻ mạng xã hội">
            <Input label={`Meta title (${form.seo.metaTitle.length}/60)`} value={form.seo.metaTitle} onChange={(e) => setNested('seo', 'metaTitle', e.target.value)} placeholder={form.title} />
            <Input label={`Meta description (${form.seo.metaDesc.length}/160)`} as="textarea" rows={2} value={form.seo.metaDesc} onChange={(e) => setNested('seo', 'metaDesc', e.target.value)} placeholder={form.excerpt} />
            <Input label="Ảnh Open Graph (URL, để trống = dùng ảnh bìa)" value={form.seo.ogImage} onChange={(e) => setNested('seo', 'ogImage', e.target.value)} />
            <div className="rounded-xl border border-gray-100 p-4">
              <p className="text-xs text-gray-400">Xem trước trên Google</p>
              <p className="mt-1 truncate text-lg text-blue-700">{form.seo.metaTitle || form.title || 'Tiêu đề bài viết'}</p>
              <p className="text-xs text-emerald-700">marketpulse.vn/blog/{form.slug}</p>
              <p className="line-clamp-2 text-sm text-gray-600">{form.seo.metaDesc || form.excerpt || 'Mô tả bài viết sẽ hiển thị ở đây.'}</p>
            </div>
          </Panel>

          <Panel title="Khối CTA cuối bài">
            <Input label="Nội dung kêu gọi" value={form.cta.text} onChange={(e) => setNested('cta', 'text', e.target.value)} placeholder="Tải ebook miễn phí" />
            <Input label="Link nút bấm" value={form.cta.link} onChange={(e) => setNested('cta', 'link', e.target.value)} placeholder="https://... hoặc /contact" />
          </Panel>
        </div>

        <div className="space-y-6">
          <Panel title="Ảnh bìa">
            <label className="group relative block aspect-video cursor-pointer overflow-hidden rounded-xl border-2 border-dashed border-gray-200 hover:border-orange-300">
              {form.coverImage
                ? <img src={form.coverImage} alt="Ảnh bìa" className="h-full w-full object-cover" />
                : <span className="grid h-full place-items-center text-sm text-gray-400"><span className="flex flex-col items-center gap-2"><ImagePlus size={28} /> Chọn ảnh bìa</span></span>}
              <input type="file" accept="image/*" className="hidden" onChange={handleCover} />
            </label>
            <Input value={form.coverImage.startsWith('data:') ? '' : form.coverImage} onChange={(e) => set('coverImage', e.target.value)} placeholder="...hoặc dán URL ảnh" />
          </Panel>

          <Panel title="Phân loại">
            <Input label="Danh mục" as="select" value={form.category} onChange={(e) => set('category', e.target.value)}>
              <option value="">-- Chọn danh mục --</option>
              {categories?.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}
            </Input>
            <Input label="Thẻ (cách nhau bởi dấu phẩy)" value={form.tags} onChange={(e) => set('tags', e.target.value)} placeholder="facebook-ads, tiktok" />
            <label className="flex items-center gap-3 text-sm font-medium text-gray-700">
              <input type="checkbox" checked={form.featured} onChange={(e) => set('featured', e.target.checked)} className="h-4 w-4 accent-orange-500" />
              Bài nổi bật (hiện ở banner trang chủ)
            </label>
          </Panel>
        </div>
      </div>
    </>
  );
}
