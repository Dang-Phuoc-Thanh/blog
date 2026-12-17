// true nếu người dùng bật "giảm chuyển động" trong hệ điều hành → tắt hiệu ứng
export const prefersReducedMotion = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
