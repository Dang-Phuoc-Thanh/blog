import DOMPurify from 'dompurify';
import { slugify } from './slugify.js';

// Làm sạch HTML bài viết, gắn id cho các thẻ h2/h3 và trả về danh sách mục lục
export function buildToc(html = '') {
  const clean = DOMPurify.sanitize(html);
  const doc = new DOMParser().parseFromString(clean, 'text/html');
  const headings = [];
  doc.querySelectorAll('h2, h3').forEach((el, index) => {
    const id = `${slugify(el.textContent) || 'muc'}-${index}`;
    el.id = id;
    headings.push({ id, text: el.textContent, level: el.tagName === 'H2' ? 2 : 3 });
  });
  return { html: doc.body.innerHTML, headings };
}
