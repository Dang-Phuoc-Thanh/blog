import mongoose from 'mongoose';
import slugify from 'slugify';

const postSchema = new mongoose.Schema(
  {
    title: { type: String, required: [true, 'Vui lòng nhập tiêu đề'], trim: true, maxlength: 200 },
    slug: { type: String, unique: true, lowercase: true, index: true },
    excerpt: { type: String, default: '', maxlength: 400 },
    content: { type: String, default: '' }, // HTML từ trình soạn thảo
    coverImage: { type: String, default: '' },
    author: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    category: { type: mongoose.Schema.Types.ObjectId, ref: 'Category', required: true },
    tags: [{ type: String, lowercase: true, trim: true }],
    status: { type: String, enum: ['draft', 'published'], default: 'draft' },
    featured: { type: Boolean, default: false },
    views: { type: Number, default: 0 },
    likes: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    seo: {
      metaTitle: { type: String, default: '' },
      metaDesc: { type: String, default: '' },
      ogImage: { type: String, default: '' },
    },
    cta: {
      text: { type: String, default: '' },
      link: { type: String, default: '' },
    },
    readingTime: { type: Number, default: 1 }, // phút
  },
  { timestamps: true },
);

// Index cho các truy vấn hay dùng
postSchema.index({ status: 1, createdAt: -1 }); // danh sách mới nhất
postSchema.index({ status: 1, views: -1 }); // xem nhiều
postSchema.index({ category: 1 });
postSchema.index({ tags: 1 });
postSchema.index({ title: 'text', excerpt: 'text' }); // tìm kiếm full-text

// Tự tạo slug + tính thời gian đọc trước khi lưu
postSchema.pre('validate', function () {
  if (!this.slug && this.title) {
    this.slug = slugify(this.title, { lower: true, strict: true, locale: 'vi' });
  }
  if (this.isModified('content')) {
    const words = this.content.replace(/<[^>]+>/g, ' ').trim().split(/\s+/).filter(Boolean).length;
    this.readingTime = Math.max(1, Math.ceil(words / 200));
  }
});

export default mongoose.model('Post', postSchema);
