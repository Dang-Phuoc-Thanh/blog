# MarketPulse — Blog Marketing Sản Phẩm

> Tài liệu đặc tả dự án. Đọc kỹ file này trước khi code. Mọi thay đổi về chức năng, cấu trúc phải cập nhật lại file này.

## 0. Tổng quan

- **Tên dự án:** MarketPulse (tạm thời — xem mục 11)
- **Mô tả:** Blog chia sẻ kiến thức marketing, case study và review chiến dịch quảng bá sản phẩm.
- **Ngôn ngữ giao diện:** Tiếng Việt
- **Stack:**
  - Frontend: React + Vite + Tailwind CSS
  - Backend: Node.js + Express.js
  - Database: MongoDB + Mongoose

---

## 1. Vai trò người dùng

| Vai trò | Quyền |
|---|---|
| **Khách** | Đọc bài, tìm kiếm, lọc, chia sẻ, đăng ký nhận bản tin |
| **Thành viên (user)** | Như khách + bình luận, thả tim, lưu bài, sửa hồ sơ |
| **Tác giả / Admin** | Viết & quản lý bài, quản lý danh mục, người dùng, bình luận, xem thống kê |

---

## 2. Chức năng

### A. Chức năng chính (bắt buộc)

1. **Tài khoản:** đăng ký, đăng nhập (JWT), đăng xuất, sửa hồ sơ, đổi avatar
2. **Bài viết:** viết, sửa, xoá; trình soạn thảo rich text; ảnh bìa; lưu nháp hoặc đăng ngay
3. **Danh mục chuyên đề marketing:** Digital Marketing, Content Marketing, SEO, Social Media, Branding, Case Study, Ra mắt sản phẩm
4. **Thẻ (tag):** #facebook-ads, #tiktok, #email, ...
5. **Trang chủ:** bài nổi bật (banner), bài mới nhất, bài xem nhiều, danh sách theo danh mục
6. **Chi tiết bài:** thời gian đọc ước tính, mục lục, bài liên quan, nút chia sẻ (Facebook, X, LinkedIn, copy link)
7. **Tìm kiếm & lọc:** theo từ khoá, danh mục, tag; sắp xếp mới nhất / xem nhiều; phân trang
8. **Bình luận:** chỉ thành viên; admin được xoá bình luận
9. **Trang tác giả:** thông tin + danh sách bài của tác giả

### B. Công cụ đặc thù cho blog marketing ⭐

10. **Newsletter:** ô nhập email ở footer và cuối bài; admin xem và xuất danh sách ra CSV
11. **Khối CTA (kêu gọi hành động):** chèn cuối bài (VD: "Tải ebook miễn phí", "Liên hệ tư vấn") với nút dẫn link
12. **SEO cho từng bài:** slug thân thiện, meta title, meta description, ảnh Open Graph
13. **Lượt xem & lượt thích** cho từng bài
14. **Dashboard thống kê (admin):** tổng bài, lượt xem, số người đăng ký bản tin, top 5 bài hot, biểu đồ lượt xem theo ngày
15. **Form liên hệ / hợp tác quảng cáo:** khách gửi yêu cầu, admin xem trong trang quản trị
16. **Viết bài bằng AI (Groq):** author/admin nhập chủ đề, chọn danh mục, hook mở bài, loại ảnh bìa, giọng văn, độ dài → server tìm thông tin trên web (Groq `browser_search`), viết bài (JSON), tạo ảnh bìa (Pollinations, lưu `uploads/`) → **xem trước**, rồi mới đăng / lưu nháp / mở trong trình soạn thảo. API AI không lưu CSDL; bài chỉ được tạo qua `POST /api/posts`. Gói miễn phí: Groq ~200k token/ngày/model (1 lần tìm kiếm ≈ 25–30k), Pollinations 1 ảnh / 45 giây

**Trải nghiệm dashboard admin:** giao diện responsive theo tông cam `#F97316` + xám đậm; các thẻ thống kê, biểu đồ và danh sách có hiệu ứng xuất hiện nhẹ khi tải, hover tinh tế; biểu đồ có tooltip khi rê chuột và chọn được khoảng thời gian 7 / 30 ngày. Tôn trọng thiết lập giảm chuyển động của hệ điều hành.

### C. Nâng cao (làm nếu còn thời gian)

- [ ] Lưu bài (bookmark)
- [ ] Dark mode
- [ ] Hẹn giờ đăng bài
- [ ] Upload ảnh lên Cloudinary (mặc định: lưu trên server)
- [ ] Gửi email bản tin thật qua Nodemailer

---

## 3. Danh sách trang (Frontend)

### Phía người đọc
| Trang | Route |
|---|---|
| Trang chủ | `/` |
| Danh sách bài | `/blog` |
| Chi tiết bài | `/blog/:slug` |
| Danh mục | `/category/:slug` |
| Tìm kiếm | `/search?q=` |
| Tác giả | `/author/:username` |
| Giới thiệu | `/about` |
| Liên hệ | `/contact` |
| Đăng nhập / Đăng ký | `/login`, `/register` |
| Hồ sơ cá nhân | `/profile` |
| 404 | `*` |

### Phía quản trị (`/admin`) — author vào được Dashboard (thống kê bài của mình, lọc theo thời gian / trạng thái / danh mục) + Bài viết (chỉ bài của mình); các mục còn lại chỉ admin. Sidebar ghi "TRANG QUẢN TRỊ" (admin) hoặc "GÓC TÁC GIẢ" (author)
| Trang | Route |
|---|---|
| Dashboard thống kê | `/admin` |
| Quản lý bài viết | `/admin/posts` |
| Viết / Sửa bài | `/admin/posts/new`, `/admin/posts/:id/edit` (nhận `location.state.draft` từ trang AI) |
| Viết bài bằng AI (author, admin) | `/admin/posts/ai` |
| Danh mục & tag | `/admin/categories` |
| Bình luận | `/admin/comments` |
| Người dùng | `/admin/users` |
| Đăng ký bản tin | `/admin/subscribers` |
| Hộp thư liên hệ | `/admin/contacts` |

---

## 4. Cơ sở dữ liệu (MongoDB)

| Collection | Trường chính |
|---|---|
| `users` | name, username, email, password (hash), avatar, bio, role (`user` / `author` / `admin`) |
| `posts` | title, slug, excerpt, content, coverImage, author (ref User), category (ref Category), tags[], status (`draft` / `published`), featured, views, likes[] (ref User), seo { metaTitle, metaDesc, ogImage }, cta { text, link }, readingTime |
| `categories` | name, slug, description, color |
| `comments` | post (ref Post), user (ref User), content |
| `subscribers` | email (unique) |
| `contacts` | name, email, subject, message, isRead |
| `dailystats` | date (`YYYY-MM-DD`, giờ máy chủ, unique), views — cộng 1 mỗi lần xem bài, dùng cho biểu đồ Dashboard |

Tất cả collection bật `timestamps: true`.

---

## 5. API

```
Auth        POST   /api/auth/register
            POST   /api/auth/login
            GET    /api/auth/me

Posts       GET    /api/posts?page=&limit=&q=&category=&tag=&sort=
            GET    /api/posts/featured
            GET    /api/posts/popular
            GET    /api/posts/tags                 (danh sách tag + số bài)
            GET    /api/posts/id/:id               (author, admin — dùng cho trang sửa bài)
            GET    /api/posts/:slug                (trả { post, related }; KHÔNG tăng views)
            POST   /api/posts                      (author, admin)
            PUT    /api/posts/:id                  (chủ bài, admin)
            DELETE /api/posts/:id                  (chủ bài, admin)
            POST   /api/posts/:id/like             (user)
            POST   /api/posts/:id/view             (công khai, +1 views & dailystats; client chỉ gọi 1 lần/bài/phiên qua sessionStorage)

Categories  GET    /api/categories
            POST   /api/categories                 (admin)
            PUT    /api/categories/:id             (admin)
            DELETE /api/categories/:id             (admin)

Comments    GET    /api/comments                   (admin, tất cả bình luận)
            GET    /api/posts/:id/comments
            POST   /api/posts/:id/comments         (user)
            DELETE /api/comments/:id               (chủ comment, admin)

Newsletter  POST   /api/subscribers
            GET    /api/subscribers                (admin)
            GET    /api/subscribers/export         (admin, CSV)

Contact     POST   /api/contacts
            GET    /api/contacts                   (admin)
            PATCH  /api/contacts/:id               (admin, đánh dấu đã đọc)

Users       GET    /api/users/:username
            PUT    /api/users/me                   (user)
            PUT    /api/users/me/password          (user, { currentPassword, newPassword })
            GET    /api/users                      (admin)
            PATCH  /api/users/:id                  (admin, đổi role)
            DELETE /api/users/:id                  (admin)

Stats       GET    /api/stats                      (admin, toàn blog)
            GET    /api/stats/me                   (author, admin — bài của chính mình kèm views/likes/comments; client tự lọc)

Upload      POST   /api/upload                     (user, field "image", trả { url: "/uploads/..." } — đường dẫn tương đối)

AI          POST   /api/ai/generate-post           (author, admin; { topic, category, hooks[], customHook, tone, length, imageStyle, useSearch }
                                                    → { post, imagePrompt, sources[], warnings[] }; KHÔNG lưu CSDL)
            POST   /api/ai/cover                   (author, admin; { prompt, imageStyle } → { coverImage })
```

`GET /api/posts` trả `data: { posts, page, totalPages, total }`; tham số thêm: `author` (id), `status=all` (chỉ staff, gồm bản nháp). Route `/tags`, `/featured`, `/popular`, `/id/:id` phải khai báo **trước** `/:slug`.

**Định dạng response thống nhất:**
```json
{ "success": true, "data": {}, "message": "" }
{ "success": false, "message": "Mô tả lỗi" }
```

---

## 6. Cấu trúc thư mục

```
marketpulse/
├── client/                          # React + Vite + Tailwind
│   ├── public/
│   ├── src/
│   │   ├── assets/
│   │   ├── components/
│   │   │   ├── admin/         PageHeader, MetricCard (số chạy), AuthorStats (thống kê + lọc cho tác giả)
│   │   │   ├── layout/        Header, Footer, AdminSidebar
│   │   │   ├── post/          PostCard, PostList, ShareButtons, TableOfContents, CTABox
│   │   │   ├── common/        Button, Input, Modal, Pagination, Loader, EmptyState, ErrorBoundary
│   │   │   └── widgets/       NewsletterForm, SearchBar, CategoryList, PostFilters
│   │   ├── pages/
│   │   │   ├── public/        Home, Blog, PostDetail, Category, Search, Author, About, Contact, NotFound
│   │   │   ├── auth/          Login, Register, Profile, AuthCard
│   │   │   └── admin/         Dashboard, PostManager, PostEditor, AiWriter, Categories, Comments, Users, Subscribers, Contacts
│   │   ├── context/           AuthContext.jsx
│   │   ├── services/          api.js, authService.js, postService.js, aiService.js, ... + mock/ (dữ liệu giả khi VITE_USE_MOCK=true)
│   │   ├── hooks/             useAuth.js, useFetch.js, usePostQuery.js, useDocumentMeta.js, useCountUp.js, useFlipList.js, useReducedMotion.js
│   │   ├── routes/            AppRoutes.jsx, ProtectedRoute.jsx, AdminRoute.jsx
│   │   ├── utils/             formatDate.js, readingTime.js, slugify.js, toc.js
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── index.html
│   ├── eslint.config.js
│   └── vite.config.js
│
├── server/                          # Node.js + Express
│   ├── src/
│   │   ├── config/            db.js
│   │   ├── models/            User, Post, Category, Comment, Subscriber, Contact, DailyStat, index.js
│   │   ├── controllers/       auth, post, category, comment, subscriber, contact, user, stats, ai
│   │   ├── routes/            *.routes.js tương ứng
│   │   ├── middlewares/       auth.js (protect, optionalAuth), isAdmin.js (isAdmin, isStaff), validate.js, upload.js, errorHandler.js
│   │   ├── utils/             slugify.js (slugify, uniqueSlug), generateToken.js, response.js (ok, HttpError), groq.js (searchWeb, chatJson), aiImage.js (createCoverImage)
│   │   ├── seed/              seed.js (xoá sạch DB rồi tạo dữ liệu mẫu), backup.js / restore.js (sao lưu / khôi phục DB + uploads qua server/backup/, định dạng EJSON)
│   │   └── app.js
│   ├── uploads/
│   ├── .env                   # (tự tạo, không commit)
│   └── server.js
│
├── docs/                          # usecase/, kientruc/, csdl/ (ảnh sơ đồ PNG cho báo cáo)
├── README.md
└── .gitignore
```

---

## 7. Package dự kiến

**Server (đã cài):** express 5, mongoose, dotenv, cors, bcryptjs, jsonwebtoken, multer, express-validator, slugify · dev: nodemon

Express 5 tự chuyển lỗi của hàm `async` tới `errorHandler`, nên controller chỉ cần `throw new HttpError(status, message)`. CSV được tạo thủ công (có BOM cho Excel) nên không cần json2csv.

**Client (đã cài):** react-router-dom, axios, react-quill-new, react-hot-toast, recharts, lucide-react, dompurify · dev: tailwindcss v4 + @tailwindcss/vite + @tailwindcss/typography, eslint

Tailwind v4 không cần `tailwind.config.js`: theme khai báo bằng `@theme` trong `src/index.css`.

---

## 8. Biến môi trường

`server/.env` (tự tạo, không commit)
```
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/marketpulse
JWT_SECRET=doi_chuoi_bi_mat_nay
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173   # nhiều địa chỉ thì cách nhau bởi dấu phẩy
GROQ_API_KEY=                      # viết bài bằng AI (https://console.groq.com/keys)
# GROQ_MODEL=openai/gpt-oss-120b         # tuỳ chọn: model viết bài (lỗi/hết lượt → tự thử qwen, gpt-oss-20b)
# GROQ_SEARCH_MODEL=openai/gpt-oss-20b   # tuỳ chọn: model tìm kiếm web
# POLLINATIONS_API_KEY=                  # tuỳ chọn: tạo ảnh bìa không giới hạn
```

`client/.env` (tự tạo, không commit)
```
VITE_API_URL=http://localhost:5000/api
VITE_USE_MOCK=true   # true = chạy giao diện bằng dữ liệu giả; false = gọi API thật
```

---

## 9. Quy trình code

**Tiến độ:** ✅ Frontend · ✅ Server + API · ✅ MongoDB (local) + seed. Còn lại: mục C (nâng cao), câu hỏi #6 ở mục 11.


1. Dựng khung `client/` và `server/`, kết nối MongoDB
2. Backend: Models → Auth → Posts → Categories → Comments → Newsletter, Contact → Stats
3. Script seed dữ liệu mẫu (~20 bài marketing tiếng Việt, 7 danh mục, 1 admin, 2 user)
4. Frontend: Layout → Auth → Trang chủ, danh sách, chi tiết → Tìm kiếm, lọc → Admin
5. Tinh chỉnh giao diện, responsive, viết README hướng dẫn chạy

---

## 10. Quy ước code

- Dùng **ES Modules** (`import/export`) cho cả client và server
- Component React dạng function + hooks (ngoại lệ duy nhất: `ErrorBoundary` phải là class); tên file component **PascalCase** (`PostCard.jsx`)
- Tên biến, hàm **camelCase**; route API **kebab-case**, số nhiều (`/api/posts`)
- Controller dùng `async/await`, lỗi chuyển về `errorHandler` qua `next(err)`
- Validate input bằng `express-validator` ở mọi route POST/PUT
- Controller chỉ nhận các trường được phép (whitelist), không `create(req.body)` trực tiếp
- Ảnh upload lưu đường dẫn tương đối `/uploads/...`, không gắn host; khi dev Vite proxy `/uploads` sang server (`client/vite.config.js`)
- Ảnh chèn trong trình soạn thảo phải upload lên server, không nhúng base64 vào `content`
- Ngày thống kê dùng `localDate()` (giờ máy chủ), không dùng `toISOString()` (giờ UTC)
- Mật khẩu hash bằng bcrypt; không trả `password` trong response
- Không commit `.env`, `node_modules`, `uploads/`
- Giao diện: Tailwind, không viết CSS riêng trừ khi cần (VD: nội dung bài viết)
- `App.jsx` chỉ render `<AppRoutes />`; mỗi trang là một file trong `src/pages`, không viết trang trong App.jsx
- Trang gọi dữ liệu qua `services/*`, không gọi axios trực tiếp trong component
- Hiệu ứng (số chạy, danh sách trượt) phải kiểm tra `prefersReducedMotion()` và tắt khi người dùng bật giảm chuyển động
- `useEffect` không được trả về giá trị khác hàm (VD: `() => window.scrollTo()` trả Promise trên Chrome mới → lỗi)
- Văn bản hiển thị trên giao diện bằng tiếng Việt

### Giao diện
- Phong cách hiện đại, sạch, kiểu tạp chí công nghệ
- Màu chủ đạo: cam `#F97316` + xám đậm `#1F2937`
- Font: Inter hoặc Be Vietnam Pro
- Responsive mobile-first

---

## 11. Cần xác nhận trước khi code ❓

| # | Câu hỏi | Mặc định đề xuất | Chốt |
|---|---|---|---|
| 1 | Tên blog | MarketPulse | MarketPulse |
| 2 | Giữ toàn bộ chức năng A + B? Lấy mục nào ở C? | Giữ A + B, chưa làm C | A + B |
| 3 | Ai được viết bài? | Chỉ author/admin | author/admin |
| 4 | Lưu ảnh ở đâu? | Trên server (`uploads/`) | server |
| 5 | Màu sắc giao diện | Cam + xám đậm | cam + xám đậm |
| 6 | Viết sẵn ~20 bài mẫu tiếng Việt? | Có | |
