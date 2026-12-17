// Ước tính thời gian đọc: ~200 từ/phút
export function readingTime(html = '') {
  const text = html.replace(/<[^>]+>/g, ' ');
  const words = text.trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.ceil(words / 200));
}
