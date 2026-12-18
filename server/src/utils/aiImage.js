import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';

// Loại hình ảnh bìa người viết chọn → phong cách đưa vào prompt tạo ảnh
export const IMAGE_STYLES = {
  photo: 'realistic professional editorial photograph, natural lighting, shallow depth of field, high detail',
  illustration: 'modern flat vector illustration, clean shapes, orange and dark gray color palette',
  '3d': '3D render, soft studio lighting, isometric, glossy clay style, orange accents',
  minimal: 'minimalist abstract composition, geometric shapes, lots of negative space, orange and charcoal tones',
};

const EXT = { 'image/jpeg': '.jpg', 'image/png': '.png', 'image/webp': '.webp' };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// Gói miễn phí của Pollinations: 1 ảnh / 45 giây cho mỗi mạng, đôi khi báo bận (503).
// Bị giới hạn hoặc bận → đợi theo Retry-After (tối đa 50 giây) rồi thử lại 1 lần.
// Có POLLINATIONS_API_KEY trong .env thì không bị giới hạn.
async function fetchImage(url) {
  const headers = process.env.POLLINATIONS_API_KEY ? { Authorization: `Bearer ${process.env.POLLINATIONS_API_KEY}` } : {};
  for (let attempt = 1; ; attempt += 1) {
    const res = await fetch(url, { headers, signal: AbortSignal.timeout(90_000) });
    if (res.ok) return res;
    const retryable = [402, 429, 503].includes(res.status);
    if (!retryable || attempt > 1) {
      throw new Error(res.status === 402 || res.status === 429
        ? 'dịch vụ ảnh miễn phí chỉ cho tạo 1 ảnh mỗi 45 giây, đợi một lát rồi bấm "Tạo ảnh khác"'
        : `dịch vụ tạo ảnh lỗi ${res.status}`);
    }
    await sleep(Math.min(Number(res.headers.get('retry-after')) || 15, 50) * 1000 + 3000);
  }
}

/**
 * Tạo ảnh bìa từ mô tả (Pollinations.ai, miễn phí, không cần key) rồi lưu vào uploads/.
 * Trả đường dẫn tương đối "/uploads/..." theo quy ước dự án.
 */
export async function createCoverImage(prompt, style) {
  const full = `${prompt}, ${IMAGE_STYLES[style] || IMAGE_STYLES.photo}, no text, no letters, no watermark`;
  const seed = crypto.randomInt(1, 1_000_000);
  const url = `https://image.pollinations.ai/prompt/${encodeURIComponent(full)}?width=1200&height=630&nologo=true&seed=${seed}`;

  const res = await fetchImage(url);
  const type = (res.headers.get('content-type') || '').split(';')[0];
  const buf = Buffer.from(await res.arrayBuffer());
  if (!EXT[type]) throw new Error('Dịch vụ tạo ảnh không trả về ảnh');
  if (buf.length > 5 * 1024 * 1024) throw new Error('Ảnh tạo ra quá lớn');

  const name = `ai-${Date.now()}-${crypto.randomBytes(4).toString('hex')}${EXT[type]}`;
  await fs.mkdir('uploads', { recursive: true });
  await fs.writeFile(path.join('uploads', name), buf);
  return `/uploads/${name}`;
}
