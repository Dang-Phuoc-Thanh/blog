# Hướng dẫn xây dựng CSDL MongoDB cho MarketPulse

Làm lần lượt từ Bước 1 đến Bước 8. Xong Bước 7 là bạn đã có database với dữ liệu mẫu để xem trong MongoDB Compass.

---

## Bước 1. Chọn nơi chạy MongoDB

Chọn **một** trong hai cách:

### Cách A — MongoDB Atlas (cloud, miễn phí) ✅ khuyên dùng
1. Vào https://www.mongodb.com/cloud/atlas/register → đăng ký tài khoản.
2. **Create a deployment** → chọn gói **M0 (Free)** → Provider bất kỳ → Region gần nhất (Singapore) → **Create**.
3. Màn hình **Security Quickstart**:
   - *Username / Password*: đặt ví dụ `marketpulse` / `MatKhauManh123` → **Create Database User**. Ghi lại mật khẩu.
   - *IP Access List*: bấm **Add My Current IP Address**. (Khi học có thể thêm `0.0.0.0/0` để mọi IP vào được — **không** dùng cách này khi chạy thật.)
4. Bấm **Connect** → **Drivers** → copy chuỗi kết nối, dạng:
   ```
   mongodb+srv://marketpulse:<db_password>@cluster0.xxxxx.mongodb.net/?retryWrites=true&w=majority
   ```
5. Thay `<db_password>` bằng mật khẩu và **chèn tên database `marketpulse` vào sau `.net/`**:
   ```
   mongodb+srv://marketpulse:MatKhauManh123@cluster0.xxxxx.mongodb.net/marketpulse?retryWrites=true&w=majority
   ```
   > Nếu mật khẩu có ký tự đặc biệt (`@ : / ? #`) phải mã hoá, ví dụ `@` → `%40`.

### Cách B — Cài MongoDB trên máy (Windows)
1. Tải **MongoDB Community Server** (file `.msi`): https://www.mongodb.com/try/download/community
2. Cài đặt chọn **Complete**, tích **Install MongoDB as a Service** và **Install MongoDB Compass**.
3. Chuỗi kết nối của bạn là:
   ```
   mongodb://127.0.0.1:27017/marketpulse
   ```
   > Dùng `127.0.0.1` thay vì `localhost` để tránh lỗi IPv6 trên Node 18+.

### Cài MongoDB Compass (giao diện xem dữ liệu)
Cách B đã cài sẵn. Cách A thì tải tại https://www.mongodb.com/try/download/compass. Mở Compass → **New connection** → dán chuỗi kết nối → **Connect**.

---

## Bước 2. Tạo project server

Mở terminal tại thư mục `blog/`:

```bash
mkdir server
cd server
npm init -y
npm i express mongoose dotenv cors bcryptjs jsonwebtoken multer express-validator slugify json2csv
npm i -D nodemon
mkdir -p src/config src/models src/seed uploads
```

Mở `server/package.json`, thêm `"type": "module"` và sửa phần `scripts`:

```json
{
  "type": "module",
  "scripts": {
    "dev": "nodemon server.js",
    "start": "node server.js",
    "seed": "node src/seed/seed.js"
  }
}
```

Tạo `server/.gitignore`:

```
node_modules
.env
uploads/*
```

---

## Bước 3. Biến môi trường

Tạo `server/.env` (dán chuỗi kết nối ở Bước 1):

```
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/marketpulse
JWT_SECRET=doi_chuoi_bi_mat_nay_that_dai_va_ngau_nhien
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
```

Tạo thêm `server/.env.example` cùng nội dung nhưng **bỏ mật khẩu thật** — file này được commit, file `.env` thì không.

---

## Bước 4. Kết nối database

**`server/src/config/db.js`**

```js
import mongoose from 'mongoose';

export default async function connectDB() {
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI);
    console.log(`✅ MongoDB đã kết nối: ${conn.connection.host}/${conn.connection.name}`);
  } catch (err) {
    console.error('❌ Lỗi kết nối MongoDB:', err.message);
    process.exit(1);
  }
}
```

---

## Bước 5. Tạo các Model (6 collection)

Nguyên tắc chung:
- `timestamps: true` → Mongoose tự thêm `createdAt`, `updatedAt`.
- Liên kết giữa collection dùng `ObjectId` + `ref` (để `.populate()` lấy dữ liệu kèm theo).
- Trường hay tìm/lọc thì đánh `index` để truy vấn nhanh.

### 5.1 `users`

**`server/src/models/User.js`**

```js
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: [true, 'Vui lòng nhập họ tên'], trim: true, maxlength: 60 },
    username: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^[a-z0-9_]{3,20}$/, 'Username 3–20 ký tự: chữ thường, số, dấu _'],
    },
    email: {
      type: String,
      required: [true, 'Vui lòng nhập email'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, 'Email không hợp lệ'],
    },
    password: { type: String, required: true, minlength: 6, select: false }, // select:false = mặc định không trả về
    avatar: { type: String, default: '' },
    bio: { type: String, default: '', maxlength: 300 },
    role: { type: String, enum: ['user', 'author', 'admin'], default: 'user' },
  },
  {
    timestamps: true,
    // Khi trả JSON về client luôn bỏ password (kể cả ngay sau khi tạo user)
    toJSON: {
      transform: (doc, ret) => {
        delete ret.password;
        return ret;
      },
    },
  },
);

// Tự hash mật khẩu trước khi lưu (chỉ khi mật khẩu thay đổi)
userSchema.pre('save', async function () {
  if (!this.isModified('password')) return;
  this.password = await bcrypt.hash(this.password, 10);
});

// So sánh mật khẩu khi đăng nhập: user.matchPassword('123456')
userSchema.methods.matchPassword = function (plain) {
  return bcrypt.compare(plain, this.password);
};

export default mongoose.model('User', userSchema);
```

### 5.2 `categories`

**`server/src/models/Category.js`**

```js
import mongoose from 'mongoose';
import slugify from 'slugify';

const categorySchema = new mongoose.Schema(
  {
    name: { type: String, required: true, unique: true, trim: true },
    slug: { type: String, unique: true, lowercase: true },
    description: { type: String, default: '' },
    color: { type: String, default: '#F97316' },
  },
  { timestamps: true },
);

categorySchema.pre('validate', function () {
  if (!this.slug && this.name) this.slug = slugify(this.name, { lower: true, strict: true, locale: 'vi' });
});

export default mongoose.model('Category', categorySchema);
```

### 5.3 `posts` (collection quan trọng nhất)

**`server/src/models/Post.js`**

```js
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
```

> **Vì sao `likes` là mảng ObjectId?** Để biết *ai* đã thả tim (tránh 1 người thả nhiều lần) và đếm bằng `likes.length`.

### 5.4 `comments`

**`server/src/models/Comment.js`**

```js
import mongoose from 'mongoose';

const commentSchema = new mongoose.Schema(
  {
    post: { type: mongoose.Schema.Types.ObjectId, ref: 'Post', required: true, index: true },
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    content: { type: String, required: [true, 'Nội dung bình luận trống'], trim: true, maxlength: 1000 },
  },
  { timestamps: true },
);

export default mongoose.model('Comment', commentSchema);
```

### 5.5 `subscribers`

**`server/src/models/Subscriber.js`**

```js
import mongoose from 'mongoose';

const subscriberSchema = new mongoose.Schema(
  {
    email: {
      type: String,
      required: true,
      unique: true, // 1 email chỉ đăng ký 1 lần
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, 'Email không hợp lệ'],
    },
  },
  { timestamps: true },
);

export default mongoose.model('Subscriber', subscriberSchema);
```

### 5.6 `contacts`

**`server/src/models/Contact.js`**

```js
import mongoose from 'mongoose';

const contactSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, lowercase: true, trim: true },
    subject: { type: String, default: 'Khác' },
    message: { type: String, required: true, maxlength: 3000 },
    isRead: { type: Boolean, default: false },
  },
  { timestamps: true },
);

export default mongoose.model('Contact', contactSchema);
```

### 5.7 `dailystats` (thống kê lượt xem theo ngày)

Mỗi lần có người đọc bài, server cộng 1 vào document của ngày hôm đó. Dashboard dùng collection này để vẽ biểu đồ 7/30 ngày.

**`server/src/models/DailyStat.js`**

```js
import mongoose from 'mongoose';

// Tổng lượt xem toàn blog theo ngày → dùng cho biểu đồ Dashboard.
// Mỗi ngày 1 document: { date: '2026-12-17', views: 1234 }
const dailyStatSchema = new mongoose.Schema(
  {
    date: { type: String, required: true, unique: true }, // YYYY-MM-DD
    views: { type: Number, default: 0 },
  },
  { timestamps: true },
);

export default mongoose.model('DailyStat', dailyStatSchema);
```

### 5.8 File gom model

**`server/src/models/index.js`**

```js
export { default as User } from './User.js';
export { default as Category } from './Category.js';
export { default as Post } from './Post.js';
export { default as Comment } from './Comment.js';
export { default as Subscriber } from './Subscriber.js';
export { default as Contact } from './Contact.js';
export { default as DailyStat } from './DailyStat.js';
```

### Sơ đồ quan hệ

```
users ─┬─< posts.author          (1 user viết nhiều bài)
       ├─< posts.likes[]         (nhiều user thích nhiều bài)
       └─< comments.user
categories ─< posts.category     (1 danh mục có nhiều bài)
posts ─< comments.post           (1 bài có nhiều bình luận)
subscribers, contacts, dailystats (độc lập)
```

---

## Bước 6. Server tối thiểu để kiểm tra kết nối

**`server/src/app.js`**

```js
import express from 'express';
import cors from 'cors';

const app = express();
app.use(cors({ origin: process.env.CLIENT_URL }));
app.use(express.json({ limit: '2mb' }));
app.use('/uploads', express.static('uploads'));

app.get('/api/health', (req, res) => res.json({ success: true, message: 'MarketPulse API đang chạy' }));

// (Bước tiếp theo sẽ gắn các route: auth, posts, categories, ...)

export default app;
```

**`server/server.js`**

```js
import 'dotenv/config';
import app from './src/app.js';
import connectDB from './src/config/db.js';

const PORT = process.env.PORT || 5000;

await connectDB();
app.listen(PORT, () => console.log(`🚀 Server chạy tại http://localhost:${PORT}`));
```

Chạy thử:

```bash
npm run dev
```

Thấy `✅ MongoDB đã kết nối` là thành công.

> Trong project, `server/src/app.js` đã được viết đầy đủ: gắn tất cả route API và middleware xử lý lỗi. Đoạn code ở trên chỉ là bản tối thiểu để kiểm tra kết nối. Mở http://localhost:5000/api/health để kiểm tra.

---

## Bước 7. Seed dữ liệu mẫu

Script này **xoá sạch** database `marketpulse` rồi tạo lại: 7 danh mục, 3 tài khoản, 10 bài đã đăng + 1 bản nháp, bình luận, subscriber, liên hệ, thống kê 30 ngày.

**`server/src/seed/seed.js`**

```js
import 'dotenv/config';
import mongoose from 'mongoose';
import connectDB from '../config/db.js';
import { User, Category, Post, Comment, Subscriber, Contact, DailyStat } from '../models/index.js';

const daysAgo = (n) => new Date(Date.now() - n * 86400000);
const avatar = (name) => `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=F97316&color=fff`;

const categoryData = [
  { name: 'Digital Marketing', description: 'Quảng cáo trả phí, đo lường và tối ưu chuyển đổi.', color: '#F97316' },
  { name: 'Content Marketing', description: 'Chiến lược và sản xuất nội dung.', color: '#8B5CF6' },
  { name: 'SEO', description: 'Tối ưu công cụ tìm kiếm.', color: '#10B981' },
  { name: 'Social Media', description: 'Facebook, TikTok, Instagram, LinkedIn.', color: '#3B82F6' },
  { name: 'Branding', description: 'Xây dựng và định vị thương hiệu.', color: '#EAB308' },
  { name: 'Case Study', description: 'Phân tích chiến dịch thực tế.', color: '#EF4444' },
  { name: 'Ra mắt sản phẩm', description: 'Go-to-market và launch sản phẩm.', color: '#14B8A6' },
];

// [tiêu đề, tên danh mục, tags, tác giả (0=admin,1=author), nổi bật, lượt xem, số ngày trước]
const postData = [
  ['Chiến lược TikTok Marketing cho thương hiệu mới', 'Social Media', ['tiktok', 'video-ngan'], 0, true, 12800, 2],
  ['SEO 2026: Tối ưu nội dung trong kỷ nguyên AI', 'SEO', ['seo', 'ai'], 1, true, 9400, 4],
  ['Case study: Chiến dịch “Đi để trở về” và bài học cảm xúc', 'Case Study', ['case-study', 'video'], 0, true, 8100, 6],
  ['Email Marketing: Từ inbox đến chuyển đổi', 'Digital Marketing', ['email', 'automation'], 1, false, 6700, 8],
  ['Xây dựng thương hiệu cá nhân trên LinkedIn', 'Branding', ['linkedin', 'personal-brand'], 0, false, 5200, 10],
  ['Facebook Ads 2026: Cấu trúc chiến dịch tối ưu ngân sách', 'Digital Marketing', ['facebook-ads', 'performance'], 1, false, 4800, 12],
  ['Content Pillar: Lên kế hoạch nội dung 3 tháng', 'Content Marketing', ['content', 'ke-hoach'], 0, false, 3900, 15],
  ['Checklist ra mắt sản phẩm mới trong 30 ngày', 'Ra mắt sản phẩm', ['launch', 'go-to-market'], 1, false, 3100, 18],
  ['Google Ads cho người mới: Search, PMax hay Display?', 'Digital Marketing', ['google-ads', 'performance'], 1, false, 2600, 21],
  ['Storytelling trong quảng cáo: Công thức 3 hồi', 'Content Marketing', ['storytelling', 'content'], 0, false, 2100, 25],
];

const section = (title, paragraphs) => `<h2>${title}</h2>${paragraphs.map((p) => `<p>${p}</p>`).join('')}`;
const makeContent = (title) => [
  `<p>${title} là chủ đề được rất nhiều marketer quan tâm. Bài viết tổng hợp các bước thực tế, số liệu tham khảo và lỗi thường gặp để bạn áp dụng ngay.</p>`,
  section('Bối cảnh và mục tiêu', ['Xác định rõ mục tiêu kinh doanh: tăng nhận diện, thu lead hay tăng doanh số.', 'Đặt KPI cụ thể, có thời hạn, ví dụ: tăng 30% lượt truy cập tự nhiên trong 3 tháng.']),
  section('Các bước triển khai', ['Bước 1: Nghiên cứu khách hàng mục tiêu và insight.', 'Bước 2: Chọn kênh, thông điệp và định dạng nội dung.', 'Bước 3: Chạy thử ngân sách nhỏ, đo lường rồi nhân rộng.']),
  '<h3>Công cụ gợi ý</h3><ul><li>Google Analytics 4</li><li>Canva / CapCut</li><li>Google Sheets theo dõi KPI</li></ul>',
  section('Sai lầm thường gặp', ['Chạy quá nhiều kênh khi nguồn lực còn mỏng.', 'Không gắn UTM nên không biết kênh nào mang lại chuyển đổi.']),
  section('Kết luận', ['Marketing hiệu quả đến từ thử nghiệm liên tục và đo lường kỷ luật.']),
].join('');

async function seed() {
  await connectDB();

  console.log('🧹 Xoá dữ liệu cũ...');
  const models = [User, Category, Post, Comment, Subscriber, Contact, DailyStat];
  await Promise.all(models.map((M) => M.deleteMany({})));

  // Tạo đủ index (unique, text...) ngay bây giờ. Nếu bỏ dòng này, Mongoose tạo index chạy ngầm
  // và script có thể kết thúc trước khi xong → tìm kiếm $text báo lỗi "text index required".
  await Promise.all(models.map((M) => M.syncIndexes()));

  console.log('📁 Tạo danh mục...');
  const categories = await Category.create(categoryData); // create() chạy hook pre('validate') → tự sinh slug

  console.log('👤 Tạo tài khoản...');
  // Dùng create() (không dùng insertMany) để hook hash mật khẩu được chạy
  const [admin, author, member] = await User.create([
    { name: 'Minh Anh', username: 'minhanh', email: 'admin@marketpulse.vn', password: '123456', role: 'admin', avatar: avatar('Minh Anh'), bio: 'Growth marketer 8 năm kinh nghiệm, sáng lập MarketPulse.' },
    { name: 'Quốc Bảo', username: 'quocbao', email: 'author@marketpulse.vn', password: '123456', role: 'author', avatar: avatar('Quoc Bao'), bio: 'Chuyên gia SEO & Content.' },
    { name: 'Thu Hà', username: 'thuha', email: 'user@marketpulse.vn', password: '123456', role: 'user', avatar: avatar('Thu Ha'), bio: 'Marketing executive, thích đọc case study.' },
  ]);
  const authors = [admin, author];

  console.log('📝 Tạo bài viết...');
  const posts = await Post.create(
    postData.map(([title, catName, tags, authorIndex, featured, views, age], i) => ({
      title,
      excerpt: `Hướng dẫn thực tế về ${title.toLowerCase()} — chiến lược, các bước triển khai và lỗi cần tránh.`,
      content: makeContent(title),
      coverImage: `https://picsum.photos/seed/marketpulse-${i}/1200/630`,
      author: authors[authorIndex]._id,
      category: categories.find((c) => c.name === catName)._id,
      tags,
      status: 'published',
      featured,
      views,
      likes: i % 2 ? [member._id] : [],
      seo: { metaTitle: title, metaDesc: `Tìm hiểu ${title.toLowerCase()} cùng MarketPulse.` },
      cta: { text: 'Tải ebook “100 ý tưởng content” miễn phí', link: '/contact' },
      createdAt: daysAgo(age),
    })),
  );
  await Post.create({ title: '(Nháp) Xu hướng Marketing 2027', content: '<p>Đang viết...</p>', author: admin._id, category: categories[0]._id, status: 'draft' });

  console.log('💬 Tạo bình luận, subscriber, liên hệ...');
  await Comment.create([
    { post: posts[0]._id, user: member._id, content: 'Bài viết rất thực tế, cảm ơn tác giả!' },
    { post: posts[0]._id, user: author._id, content: 'Bổ sung: nên test 3–5 hook cho mỗi video.' },
    { post: posts[1]._id, user: member._id, content: 'Phần AI Overview rất đáng chú ý.' },
  ]);
  await Subscriber.create([{ email: 'lan.nguyen@gmail.com' }, { email: 'tuan.tran@yahoo.com' }, { email: 'marketing@startup.vn' }]);
  await Contact.create([
    { name: 'Công ty ABC', email: 'pr@abc.vn', subject: 'Hợp tác quảng cáo', message: 'Chúng tôi muốn đặt banner trong 3 tháng.' },
    { name: 'Hoàng Nam', email: 'nam@gmail.com', subject: 'Góp ý nội dung', message: 'Mong blog có thêm series về Google Ads.', isRead: true },
  ]);

  console.log('📈 Tạo thống kê lượt xem 30 ngày...');
  await DailyStat.create(
    Array.from({ length: 30 }, (_, i) => ({
      date: daysAgo(29 - i).toLocaleDateString('sv-SE'), // YYYY-MM-DD theo giờ máy
      views: 1800 + Math.round(Math.sin(i / 3) * 600 + i * 40),
    })),
  );

  console.log('✅ Seed xong! Đăng nhập: admin@marketpulse.vn / 123456');
  await mongoose.disconnect();
}

seed().catch(async (err) => {
  console.error('❌ Seed lỗi:', err);
  await mongoose.disconnect();
  process.exit(1);
});
```

Chạy:

```bash
npm run seed
```

---

## Bước 8. Kiểm tra dữ liệu

### Trong Compass
Kết nối → database **marketpulse** → bạn sẽ thấy 7 collection: `users`, `categories`, `posts`, `comments`, `subscribers`, `contacts`, `dailystats`.
- Mở `users`: trường `password` là chuỗi `$2b$10$...` (đã hash) ✔
- Mở `posts`: có `slug` (vd `chien-luoc-tiktok-marketing-cho-thuong-hieu-moi`) và `readingTime` tự tính ✔
- Tab **Indexes** của `posts`: thấy các index đã khai báo ✔

### Thử vài truy vấn (ô **Filter** trong Compass hoặc tab `>_ MONGOSH`)

```js
// Bài đã đăng, mới nhất trước
db.posts.find({ status: 'published' }).sort({ createdAt: -1 })

// Top 5 bài xem nhiều
db.posts.find({ status: 'published' }, { title: 1, views: 1 }).sort({ views: -1 }).limit(5)

// Bài có tag "seo"
db.posts.find({ tags: 'seo' })

// Tìm kiếm full-text
db.posts.find({ $text: { $search: 'tiktok' } })

// Đếm số bài theo danh mục (giống dữ liệu "postCount" frontend cần)
db.posts.aggregate([
  { $match: { status: 'published' } },
  { $group: { _id: '$category', postCount: { $sum: 1 } } }
])
```

---

## Lỗi thường gặp

| Lỗi | Cách sửa |
|---|---|
| `querySrv ENOTFOUND` / `ECONNREFUSED` | Sai chuỗi kết nối, hoặc (Cách B) MongoDB service chưa chạy: mở *Services* → khởi động **MongoDB Server** |
| `bad auth : authentication failed` | Sai user/mật khẩu Atlas, hoặc mật khẩu có ký tự đặc biệt chưa mã hoá |
| Atlas treo rồi timeout | Chưa thêm IP vào **Network Access** |
| `Cannot use import statement outside a module` | Thiếu `"type": "module"` trong `server/package.json` |
| `E11000 duplicate key` | Trùng `email`/`username`/`slug` (đang có `unique`). Chạy lại `npm run seed` để làm sạch |
| `MONGO_URI` là `undefined` | File `.env` không nằm trong thư mục `server/`, hoặc thiếu `import 'dotenv/config'` |

---

## Trạng thái

✅ Đã làm xong: toàn bộ API trong `server/src` (controllers, routes, middlewares), seed vào MongoDB trên máy, và frontend đã chuyển sang gọi API thật (`client/.env`: `VITE_USE_MOCK=false`). Cách chạy xem trong `README.md`.
