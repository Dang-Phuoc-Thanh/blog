import { useEffect } from 'react';

function setMeta(attr, key, content) {
  if (!content) return;
  let tag = document.head.querySelector(`meta[${attr}="${key}"]`);
  if (!tag) {
    tag = document.createElement('meta');
    tag.setAttribute(attr, key);
    document.head.appendChild(tag);
  }
  tag.setAttribute('content', content);
}

// Cập nhật <title>, meta description và thẻ Open Graph cho từng trang
export default function useDocumentMeta({ title, description, image }) {
  useEffect(() => {
    if (title) document.title = `${title} | MarketPulse`;
    setMeta('name', 'description', description);
    setMeta('property', 'og:title', title);
    setMeta('property', 'og:description', description);
    setMeta('property', 'og:image', image);
  }, [title, description, image]);
}
