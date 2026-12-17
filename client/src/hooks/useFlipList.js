import { useLayoutEffect, useRef } from 'react';
import { prefersReducedMotion } from './useReducedMotion.js';

// Hiệu ứng FLIP cho danh sách: khi thứ tự đổi, mỗi dòng trượt từ vị trí cũ sang vị trí mới;
// dòng mới xuất hiện thì mờ dần lên. Mỗi phần tử con cần thuộc tính data-flip-key duy nhất.
// changeKey: giá trị đổi mỗi khi danh sách đổi (VD: chuỗi id đã sắp xếp).
export default function useFlipList(changeKey) {
  const containerRef = useRef(null);
  const positions = useRef(new Map());

  useLayoutEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    const reduce = prefersReducedMotion();
    const next = new Map();
    [...container.children].forEach((el, index) => {
      const key = el.dataset.flipKey;
      const top = el.offsetTop; // offsetTop không bị ảnh hưởng bởi cuộn trang hay transform
      const prev = positions.current.get(key);
      next.set(key, top);
      if (reduce || !el.animate) return;
      if (prev === undefined) {
        el.animate(
          [{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }],
          { duration: 350, delay: Math.min(index, 8) * 35, easing: 'ease-out', fill: 'backwards' },
        );
      } else if (prev !== top) {
        el.animate([{ transform: `translateY(${prev - top}px)` }, { transform: 'none' }], { duration: 450, easing: 'cubic-bezier(.2,.8,.2,1)' });
      }
    });
    positions.current = next;
  }, [changeKey]);

  return containerRef;
}
