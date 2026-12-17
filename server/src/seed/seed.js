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
