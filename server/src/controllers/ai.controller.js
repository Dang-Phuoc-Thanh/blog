import { Category } from '../models/index.js';
import { HttpError, ok } from '../utils/response.js';
import { slugify } from '../utils/slugify.js';
import { chatJson, searchWeb } from '../utils/groq.js';
import { createCoverImage } from '../utils/aiImage.js';

// Kiểu mở bài (hook) người viết chọn → hướng dẫn cho AI
export const HOOKS = {
  question: 'mở bằng một câu hỏi gợi tò mò, đánh trúng thắc mắc của người đọc',
  statistic: 'mở bằng một số liệu gây bất ngờ (chỉ dùng số liệu có trong phần nghiên cứu)',
  story: 'mở bằng một câu chuyện hoặc tình huống thực tế ngắn',
  pain: 'mở bằng việc chạm vào nỗi đau, khó khăn mà người làm marketing hay gặp',
  contrarian: 'mở bằng một quan điểm ngược số đông, gây tranh luận nhưng có lý lẽ',
  promise: 'mở bằng lời hứa lợi ích rõ ràng người đọc sẽ nhận được sau khi đọc',
};
export const TONES = {
  friendly: 'thân thiện, gần gũi, dễ hiểu',
  expert: 'chuyên gia, chặt chẽ, nhiều phân tích',
  inspiring: 'truyền cảm hứng, giàu năng lượng',
};
const LENGTHS = { short: 600, medium: 1000, long: 1500 };

// Lọc bớt thẻ nguy hiểm (client còn lọc lần nữa bằng DOMPurify khi hiển thị)
const stripDanger = (html = '') => html
  .replace(/<(script|style|iframe|object|embed)[\s\S]*?<\/\1>/gi, '')
  .replace(/\son\w+\s*=\s*(".*?"|'.*?'|[^\s>]+)/gi, '')
  .replace(/javascript:/gi, '');

const cut = (s, n) => String(s || '').trim().slice(0, n);

// POST /api/ai/generate-post — tạo bản xem trước, KHÔNG lưu vào CSDL.
// Người viết xem trước rồi mới đăng / lưu nháp qua POST /api/posts như bài thường.
export async function generatePost(req, res) {
  const { topic, category, hooks = [], customHook = '', tone = 'friendly', length = 'medium', imageStyle = 'photo', useSearch = true } = req.body;
  const cat = await Category.findById(category).select('name');
  if (!cat) throw new HttpError(400, 'Danh mục không tồn tại');

  const warnings = [];

  // 1. Tìm thông tin trên web
  let research = { summary: '', sources: [] };
  if (useSearch) {
    try {
      research = await searchWeb(topic);
    } catch (err) {
      warnings.push(`Không tìm được thông tin trên web (${err.message}). Bài được viết từ kiến thức sẵn có của AI, hãy kiểm tra lại số liệu.`);
    }
  }

  // 2. Viết bài
  const hookGuide = [...hooks.map((h) => HOOKS[h]).filter(Boolean), customHook && `hook riêng của tác giả: "${cut(customHook, 300)}"`]
    .filter(Boolean).join('; ') || 'tự chọn kiểu mở bài hấp dẫn nhất';

  const system = `Bạn là biên tập viên của MarketPulse, blog marketing tiếng Việt kiểu tạp chí công nghệ.
Chỉ trả về MỘT object JSON đúng cấu trúc:
{"title": string (≤ 90 ký tự, hấp dẫn),
 "excerpt": string (1–2 câu, ≤ 280 ký tự),
 "content": string (HTML),
 "tags": string[] (3–6 tag ngắn, không dấu, gạch nối, VD "facebook-ads"),
 "metaTitle": string (≤ 60 ký tự),
 "metaDesc": string (≤ 160 ký tự),
 "ctaText": string (câu kêu gọi hành động ngắn cuối bài, VD "Nhận tư vấn chiến lược miễn phí"),
 "imagePrompt": string (mô tả ảnh bìa bằng TIẾNG ANH, 1 câu, không chứa chữ trong ảnh)}
Quy tắc cho "content":
- Chỉ dùng thẻ <h2>, <h3>, <p>, <ul>, <ol>, <li>, <strong>, <em>, <blockquote>. KHÔNG dùng <h1>, không markdown.
- Đoạn mở đầu: ${hookGuide}.
- Có 4–6 mục <h2>, có ví dụ thực tế, có danh sách bước làm cụ thể, kết bài tóm tắt.
- Độ dài khoảng ${LENGTHS[length] || 1000} từ. Giọng văn ${TONES[tone] || TONES.friendly}.
- Chỉ dùng số liệu có trong phần nghiên cứu; nếu không có thì viết định tính, không bịa số.`;

  const user = `Chủ đề: ${topic}
Danh mục: ${cat.name}
${research.summary ? `Thông tin nghiên cứu từ web:\n${research.summary}` : 'Không có dữ liệu nghiên cứu từ web.'}`;

  const ai = await chatJson([{ role: 'system', content: system }, { role: 'user', content: user }]);
  if (!ai?.title || !ai?.content) throw new HttpError(502, 'AI chưa viết được bài, vui lòng thử lại');

  let content = stripDanger(String(ai.content));
  if (research.sources.length) {
    content += `<h3>Nguồn tham khảo</h3><ul>${research.sources
      .map((s) => `<li><a href="${encodeURI(s.url)}" target="_blank" rel="noopener noreferrer">${cut(s.title, 120).replace(/</g, '&lt;')}</a></li>`)
      .join('')}</ul>`;
  }

  // 3. Ảnh bìa
  const imagePrompt = cut(ai.imagePrompt, 400) || `${topic}, digital marketing concept`;
  let coverImage = '';
  if (imageStyle !== 'none') {
    try {
      coverImage = await createCoverImage(imagePrompt, imageStyle);
    } catch (err) {
      warnings.push(`Chưa tạo được ảnh bìa (${err.message}). Bấm "Tạo ảnh khác" hoặc tự tải ảnh lên khi chỉnh sửa.`);
    }
  }

  const title = cut(ai.title, 200);
  ok(res, {
    post: {
      title,
      slug: slugify(title),
      excerpt: cut(ai.excerpt, 400),
      content,
      coverImage,
      category: cat._id,
      tags: (Array.isArray(ai.tags) ? ai.tags : []).map((t) => slugify(String(t))).filter(Boolean).slice(0, 6),
      seo: { metaTitle: cut(ai.metaTitle, 70), metaDesc: cut(ai.metaDesc, 170), ogImage: '' },
      cta: { text: cut(ai.ctaText, 150), link: ai.ctaText ? '/contact' : '' },
    },
    imagePrompt,
    sources: research.sources,
    warnings,
  });
}

// POST /api/ai/cover — tạo lại ảnh bìa khác (giữ mô tả, đổi phong cách nếu muốn)
export async function regenerateCover(req, res) {
  const { prompt, imageStyle = 'photo' } = req.body;
  try {
    ok(res, { coverImage: await createCoverImage(cut(prompt, 400), imageStyle) });
  } catch (err) {
    throw new HttpError(502, `Chưa tạo được ảnh bìa: ${err.message}`);
  }
}
