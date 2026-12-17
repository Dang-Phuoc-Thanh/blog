// Dữ liệu giả để chạy giao diện khi chưa có backend (VITE_USE_MOCK=true).
// Cấu trúc giống hệt document trong MongoDB để sau này chuyển sang API thật không phải sửa giao diện.

const avatar = (name) => `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=F97316&color=fff`;
const cover = (seed) => `https://picsum.photos/seed/${seed}/1200/630`;
const daysAgo = (n) => new Date(Date.now() - n * 86400000).toISOString();

const section = (title, paragraphs) => `<h2>${title}</h2>${paragraphs.map((p) => `<p>${p}</p>`).join('')}`;

export const users = [
  { _id: 'u1', name: 'Minh Anh', username: 'minhanh', email: 'admin@marketpulse.vn', password: '123456', role: 'admin', avatar: avatar('Minh Anh'), bio: 'Growth marketer 8 năm kinh nghiệm, sáng lập MarketPulse.', createdAt: daysAgo(400) },
  { _id: 'u2', name: 'Quốc Bảo', username: 'quocbao', email: 'author@marketpulse.vn', password: '123456', role: 'author', avatar: avatar('Quoc Bao'), bio: 'Chuyên gia SEO & Content, từng làm agency cho nhiều thương hiệu FMCG.', createdAt: daysAgo(300) },
  { _id: 'u3', name: 'Thu Hà', username: 'thuha', email: 'user@marketpulse.vn', password: '123456', role: 'user', avatar: avatar('Thu Ha'), bio: 'Marketing executive, thích đọc case study.', createdAt: daysAgo(60) },
];

export const categories = [
  { _id: 'c1', name: 'Digital Marketing', slug: 'digital-marketing', description: 'Quảng cáo trả phí, đo lường và tối ưu chuyển đổi.', color: '#F97316' },
  { _id: 'c2', name: 'Content Marketing', slug: 'content-marketing', description: 'Chiến lược và sản xuất nội dung.', color: '#8B5CF6' },
  { _id: 'c3', name: 'SEO', slug: 'seo', description: 'Tối ưu công cụ tìm kiếm.', color: '#10B981' },
  { _id: 'c4', name: 'Social Media', slug: 'social-media', description: 'Facebook, TikTok, Instagram, LinkedIn.', color: '#3B82F6' },
  { _id: 'c5', name: 'Branding', slug: 'branding', description: 'Xây dựng và định vị thương hiệu.', color: '#EAB308' },
  { _id: 'c6', name: 'Case Study', slug: 'case-study', description: 'Phân tích chiến dịch thực tế.', color: '#EF4444' },
  { _id: 'c7', name: 'Ra mắt sản phẩm', slug: 'ra-mat-san-pham', description: 'Go-to-market và launch sản phẩm.', color: '#14B8A6' },
];

const raw = [
  ['Chiến lược TikTok Marketing cho thương hiệu mới', 'c4', ['tiktok', 'video-ngan'], 'u1', true, 12800, 2],
  ['SEO 2026: Tối ưu nội dung trong kỷ nguyên AI', 'c3', ['seo', 'ai'], 'u2', true, 9400, 4],
  ['Case study: Chiến dịch “Đi để trở về” và bài học cảm xúc', 'c6', ['case-study', 'video'], 'u1', true, 8100, 6],
  ['Email Marketing: Từ inbox đến chuyển đổi', 'c1', ['email', 'automation'], 'u2', false, 6700, 8],
  ['Xây dựng thương hiệu cá nhân trên LinkedIn', 'c5', ['linkedin', 'personal-brand'], 'u1', false, 5200, 10],
  ['Facebook Ads 2026: Cấu trúc chiến dịch tối ưu ngân sách', 'c1', ['facebook-ads', 'performance'], 'u2', false, 4800, 12],
  ['Content Pillar: Lên kế hoạch nội dung 3 tháng', 'c2', ['content', 'ke-hoach'], 'u1', false, 3900, 15],
  ['Checklist ra mắt sản phẩm mới trong 30 ngày', 'c7', ['launch', 'go-to-market'], 'u2', false, 3100, 18],
];

export const posts = raw.map(([title, category, tags, author, featured, views, age], i) => {
  const slug = title.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd').replace(/[^a-z0-9\s-]/g, '').trim().replace(/\s+/g, '-');
  const content = [
    `<p>${title} là chủ đề được rất nhiều marketer quan tâm. Bài viết này tổng hợp những bước thực tế, số liệu tham khảo và lỗi thường gặp để bạn áp dụng ngay.</p>`,
    section('Bối cảnh và mục tiêu', ['Trước khi bắt tay vào làm, hãy xác định rõ mục tiêu kinh doanh: tăng nhận diện, thu lead hay tăng doanh số. Mỗi mục tiêu sẽ dẫn tới cách đo lường khác nhau.', 'Đặt KPI cụ thể, có thời hạn, ví dụ: tăng 30% lượt truy cập tự nhiên trong 3 tháng.']),
    section('Các bước triển khai', ['Bước 1: Nghiên cứu khách hàng mục tiêu, insight và hành trình mua hàng.', 'Bước 2: Lựa chọn kênh, thông điệp chính và định dạng nội dung phù hợp.', 'Bước 3: Chạy thử với ngân sách nhỏ, đo lường rồi nhân rộng nhóm hiệu quả nhất.']),
    '<h3>Công cụ gợi ý</h3><ul><li>Google Analytics 4 để đo lường</li><li>Canva / CapCut để sản xuất nội dung</li><li>Google Sheets để theo dõi KPI hằng tuần</li></ul>',
    section('Sai lầm thường gặp', ['Chạy quá nhiều kênh cùng lúc khi nguồn lực còn mỏng.', 'Không gắn UTM nên không biết kênh nào thực sự mang lại chuyển đổi.']),
    section('Kết luận', ['Marketing hiệu quả đến từ thử nghiệm liên tục và đo lường kỷ luật. Hãy bắt đầu nhỏ, học nhanh và tối ưu dần.']),
  ].join('');
  return {
    _id: `p${i + 1}`,
    title,
    slug,
    excerpt: `Hướng dẫn thực tế về ${title.toLowerCase()} — chiến lược, các bước triển khai và lỗi cần tránh.`,
    content,
    coverImage: cover(slug),
    author,
    category,
    tags,
    status: 'published',
    featured,
    views,
    likes: i % 2 ? ['u3'] : [],
    seo: { metaTitle: title, metaDesc: `Tìm hiểu ${title.toLowerCase()} cùng MarketPulse.`, ogImage: '' },
    cta: i % 3 === 0
      ? { text: 'Tải ebook “100 ý tưởng content” miễn phí', link: '/contact' }
      : { text: 'Cần tư vấn chiến lược? Liên hệ đội ngũ MarketPulse', link: '/contact' },
    readingTime: 4 + (i % 4),
    createdAt: daysAgo(age),
    updatedAt: daysAgo(age),
  };
});

posts.push({
  ...posts[7],
  _id: 'p9',
  title: '(Nháp) Xu hướng Marketing 2027',
  slug: 'nhap-xu-huong-marketing-2027',
  status: 'draft',
  featured: false,
  views: 0,
  likes: [],
  createdAt: daysAgo(1),
});

export const comments = [
  { _id: 'cm1', post: 'p1', user: 'u3', content: 'Bài viết rất thực tế, cảm ơn tác giả!', createdAt: daysAgo(1) },
  { _id: 'cm2', post: 'p1', user: 'u2', content: 'Mình bổ sung: nên test 3–5 hook cho mỗi video.', createdAt: daysAgo(1) },
  { _id: 'cm3', post: 'p2', user: 'u3', content: 'Phần AI Overview rất đáng chú ý.', createdAt: daysAgo(2) },
];

export const subscribers = [
  { _id: 's1', email: 'lan.nguyen@gmail.com', createdAt: daysAgo(1) },
  { _id: 's2', email: 'tuan.tran@yahoo.com', createdAt: daysAgo(3) },
  { _id: 's3', email: 'marketing@startup.vn', createdAt: daysAgo(7) },
];

export const contacts = [
  { _id: 'ct1', name: 'Công ty ABC', email: 'pr@abc.vn', subject: 'Hợp tác quảng cáo', message: 'Chúng tôi muốn đặt banner trên MarketPulse trong 3 tháng.', isRead: false, createdAt: daysAgo(1) },
  { _id: 'ct2', name: 'Hoàng Nam', email: 'nam@gmail.com', subject: 'Góp ý nội dung', message: 'Mong blog có thêm series về Google Ads.', isRead: true, createdAt: daysAgo(5) },
];
