import { HttpError } from './response.js';

// Gọi Groq qua REST (chuẩn OpenAI), dùng fetch có sẵn của Node 18+, không cần cài thư viện.
const GROQ_URL = 'https://api.groq.com/openai/v1/chat/completions';

// Model viết bài: thử lần lượt, model nào bị Groq ngừng hỗ trợ thì chuyển sang model sau.
const writerModels = () => [...new Set([process.env.GROQ_MODEL, 'openai/gpt-oss-120b', 'qwen/qwen3.8-27b', 'llama-3.3-70b-versatile', 'openai/gpt-oss-20b'].filter(Boolean))];
// Model tìm kiếm web: gpt-oss dùng công cụ browser_search của Groq; groq/compound* có sẵn tìm kiếm (không cần khai báo tool).
// Mặc định gpt-oss-20b + reasoning thấp: ~7 giây, ~25–30 nghìn token/lần (gói miễn phí: 200 nghìn token/ngày/model).
const searchModel = () => process.env.GROQ_SEARCH_MODEL || 'openai/gpt-oss-20b';

async function callGroq(body, timeoutMs = 90_000) {
  if (!process.env.GROQ_API_KEY) throw new HttpError(500, 'Máy chủ chưa cấu hình GROQ_API_KEY trong file .env');
  let res;
  try {
    res = await fetch(GROQ_URL, {
      method: 'POST',
      headers: { Authorization: `Bearer ${process.env.GROQ_API_KEY}`, 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(timeoutMs),
    });
  } catch {
    throw new HttpError(504, 'Không kết nối được Groq hoặc Groq phản hồi quá lâu, vui lòng thử lại');
  }
  const json = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new HttpError(res.status === 401 ? 500 : 502, groqMessage(res.status, json));
    err.groqStatus = res.status;
    err.groqCode = json?.error?.code;
    err.retryAfter = Number(res.headers.get('retry-after')) || 0;
    throw err;
  }
  return json.choices?.[0]?.message || {};
}

function groqMessage(status, json) {
  if (status === 401) return 'GROQ_API_KEY không hợp lệ, kiểm tra lại file .env';
  if (status === 429) {
    const wait = json?.error?.message?.match(/try again in ([\dhms.]*\d[hms])/)?.[1]?.replace(/\.\d+s$/, 's');
    const daily = /per day/.test(json?.error?.message || '');
    return `Đã hết lượt dùng Groq ${daily ? 'trong ngày' : 'trong phút này'} (gói miễn phí)${wait ? `, thử lại sau ${wait}` : ', đợi một lát rồi thử lại'}`;
  }
  return `Groq báo lỗi: ${json?.error?.message || status}`;
}

// Model bị gỡ / chưa được cấp quyền / hết lượt → thử model kế tiếp
const shouldTryNext = (err) => [404, 429].includes(err.groqStatus) || /model_(decommissioned|not_found)/.test(err.groqCode || '');

/**
 * Tìm thông tin mới trên web về chủ đề. Trả { summary, sources: [{ title, url }] }.
 * Lỗi thì ném ra để controller quyết định (bài vẫn viết được, chỉ thiếu dữ liệu thực tế).
 */
export async function searchWeb(topic) {
  const model = searchModel();
  const today = new Date().toLocaleDateString('vi-VN');
  const message = await callGroq({
    model,
    messages: [{
      role: 'user',
      content: `Hôm nay là ${today}. Tìm kiếm trên web thông tin mới nhất (ưu tiên 12 tháng gần đây), đáng tin cậy về chủ đề marketing sau: "${topic}".
Chỉ tìm 1–2 lần và mở tối đa 2 trang. Tóm tắt bằng tiếng Việt thành 8–12 gạch đầu dòng: số liệu (ghi rõ năm), xu hướng,
ví dụ thương hiệu hoặc case study thực tế, mẹo áp dụng. Mỗi ý ghi kèm tên nguồn. Không bịa số liệu. Không dùng bảng.`,
    }],
    temperature: 0.2,
    ...(model.startsWith('openai/gpt-oss') ? { reasoning_effort: 'low' } : {}),
    ...(model.startsWith('groq/compound') ? {} : { tools: [{ type: 'browser_search' }], tool_choice: 'required' }),
  }, 150_000);
  // Bỏ ký hiệu trích dẫn nội bộ của công cụ, VD "【1†L134-L146】"
  const summary = (message.content || '').replace(/【[^】]*】/g, '').trim();
  return { summary, sources: extractSources(message.executed_tools).slice(0, 8) };
}

// Lấy danh sách nguồn từ các công cụ AI đã chạy:
// - groq/compound: tool.search_results.results[] = { title, url }
// - browser_search: tool "browser.open" có output dạng "URL:\nL2: https://...\nL3: Tiêu đề"
function extractSources(tools = []) {
  const sources = [];
  const add = (url, title) => {
    if (url && !/exa\.ai\/search/.test(url) && !sources.some((s) => s.url === url)) sources.push({ title: title || url, url });
  };
  for (const tool of tools) {
    for (const r of tool?.search_results?.results || []) add(r?.url, r?.title);
    if (tool?.type === 'browser.open' && typeof tool.output === 'string') {
      const lines = tool.output.split('\n').map((l) => l.replace(/^L\d+:\s?/, '').trim());
      const i = lines.findIndex((l) => /^https?:\/\//.test(l));
      const title = lines.slice(i + 1).find((l) => l && !l.startsWith('#'))?.replace(/^#\s*/, '');
      if (i >= 0) add(lines[i], title);
    }
  }
  return sources;
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// Giới hạn theo phút (chỉ cần chờ vài giây) → chờ rồi gọi lại; giới hạn theo ngày thì ném lỗi luôn
async function callWithShortRetry(body) {
  try {
    return await callGroq(body);
  } catch (err) {
    if (err.groqStatus !== 429 || !err.retryAfter || err.retryAfter > 30) throw err;
    await sleep(err.retryAfter * 1000 + 500);
    return callGroq(body);
  }
}

/** Gọi model viết bài, bắt buộc trả JSON. Trả object đã parse. */
export async function chatJson(messages) {
  let lastErr;
  for (const model of writerModels()) {
    try {
      const message = await callWithShortRetry({ model, messages, temperature: 0.7, response_format: { type: 'json_object' } });
      return JSON.parse(message.content);
    } catch (err) {
      lastErr = err;
      if (err instanceof SyntaxError) throw new HttpError(502, 'AI trả về dữ liệu không đúng định dạng, vui lòng thử lại');
      if (!shouldTryNext(err)) throw err;
    }
  }
  throw lastErr;
}
