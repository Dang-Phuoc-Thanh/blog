import { useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import useFetch from '../../hooks/useFetch.js';
import { createCategory, deleteCategory, getCategories, updateCategory } from '../../services/categoryService.js';
import { getTags } from '../../services/postService.js';
import { slugify } from '../../utils/slugify.js';
import PageHeader from '../../components/admin/PageHeader.jsx';
import Modal from '../../components/common/Modal.jsx';
import Input from '../../components/common/Input.jsx';
import Button from '../../components/common/Button.jsx';
import Loader from '../../components/common/Loader.jsx';

const emptyForm = { name: '', slug: '', description: '', color: '#F97316' };

export default function Categories() {
  const { data: categories, loading, refetch } = useFetch(getCategories);
  const { data: tags } = useFetch(getTags);
  const [editing, setEditing] = useState(null); // null = đóng, {} = thêm mới, {_id...} = sửa
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);

  const open = (category) => {
    setEditing(category || {});
    setForm(category ? { name: category.name, slug: category.slug, description: category.description || '', color: category.color } : emptyForm);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = { ...form, slug: form.slug || slugify(form.name) };
      if (editing._id) await updateCategory(editing._id, payload);
      else await createCategory(payload);
      toast.success('Đã lưu danh mục');
      setEditing(null);
      refetch();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (category) => {
    if (!window.confirm(`Xoá danh mục "${category.name}"?`)) return;
    try {
      await deleteCategory(category._id);
      toast.success('Đã xoá danh mục');
      refetch();
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <>
      <PageHeader title="Danh mục & thẻ" description="Chuyên đề marketing và các thẻ đang được dùng.">
        <Button onClick={() => open(null)}><Plus size={17} /> Thêm danh mục</Button>
      </PageHeader>

      {loading ? <Loader /> : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {categories?.map((c) => (
            <div key={c._id} className="rounded-2xl bg-white p-5 ring-1 ring-gray-100">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-2">
                  <span className="h-3 w-3 rounded-full" style={{ background: c.color }} />
                  <h3 className="font-bold text-gray-900">{c.name}</h3>
                </div>
                <div className="flex gap-1">
                  <button onClick={() => open(c)} className="rounded-lg p-1.5 text-gray-400 hover:bg-blue-50 hover:text-blue-600" title="Sửa"><Pencil size={15} /></button>
                  <button onClick={() => handleDelete(c)} className="rounded-lg p-1.5 text-gray-400 hover:bg-red-50 hover:text-red-600" title="Xoá"><Trash2 size={15} /></button>
                </div>
              </div>
              <p className="mt-1 text-xs text-gray-400">/category/{c.slug}</p>
              <p className="mt-3 line-clamp-2 text-sm text-gray-600">{c.description}</p>
              <p className="mt-3 text-xs font-semibold text-gray-500">{c.postCount ?? 0} bài viết</p>
            </div>
          ))}
        </div>
      )}

      <section className="mt-10 rounded-2xl bg-white p-6 ring-1 ring-gray-100">
        <h2 className="mb-1 font-bold text-gray-900">Thẻ (tag)</h2>
        <p className="mb-4 text-sm text-gray-500">Thẻ được tạo tự động khi gắn vào bài viết trong trình soạn thảo.</p>
        <div className="flex flex-wrap gap-2">
          {tags?.map((t) => (
            <Link key={t.name} to={`/blog?tag=${t.name}`} target="_blank" className="rounded-full bg-gray-100 px-3 py-1 text-sm text-gray-700 hover:bg-orange-50 hover:text-orange-600">
              #{t.name} <span className="text-gray-400">{t.count}</span>
            </Link>
          ))}
        </div>
      </section>

      <Modal open={!!editing} title={editing?._id ? 'Sửa danh mục' : 'Thêm danh mục'} onClose={() => setEditing(null)}>
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input label="Tên danh mục" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value, slug: editing?._id ? form.slug : slugify(e.target.value) })} />
          <Input label="Slug" value={form.slug} onChange={(e) => setForm({ ...form, slug: slugify(e.target.value) })} />
          <Input label="Mô tả" as="textarea" rows={3} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          <label className="flex items-center gap-3 text-sm font-medium text-gray-700">
            Màu nhận diện <input type="color" value={form.color} onChange={(e) => setForm({ ...form, color: e.target.value })} className="h-9 w-14 cursor-pointer rounded" />
          </label>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="secondary" onClick={() => setEditing(null)}>Huỷ</Button>
            <Button loading={saving}>Lưu</Button>
          </div>
        </form>
      </Modal>
    </>
  );
}
