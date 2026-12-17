import { Link } from 'react-router-dom';
import { ArrowRight, Sparkles } from 'lucide-react';

// Khối kêu gọi hành động cuối bài. Link nội bộ (bắt đầu bằng /) dùng <Link>, link ngoài mở tab mới.
export default function CTABox({ cta }) {
  if (!cta?.text || !cta?.link) return null;
  const internal = cta.link.startsWith('/');
  const className = 'inline-flex items-center gap-2 rounded-lg bg-white px-5 py-2.5 text-sm font-bold text-orange-600 hover:bg-orange-50';
  return (
    <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-orange-500 to-orange-600 p-8 text-white">
      <Sparkles className="absolute -right-4 -top-4 h-28 w-28 text-white/10" />
      <p className="mb-4 max-w-xl text-xl font-bold leading-snug">{cta.text}</p>
      {internal ? (
        <Link to={cta.link} className={className}>Bắt đầu ngay <ArrowRight size={16} /></Link>
      ) : (
        <a href={cta.link} target="_blank" rel="noopener noreferrer" className={className}>Bắt đầu ngay <ArrowRight size={16} /></a>
      )}
    </div>
  );
}
