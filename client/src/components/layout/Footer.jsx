import { Link } from 'react-router-dom';
import Logo from './Logo.jsx';
import NewsletterForm from '../widgets/NewsletterForm.jsx';

export default function Footer() {
  return (
    <footer className="mt-20 bg-gray-900 text-gray-400">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-[1.2fr_1fr_1.5fr]">
        <div>
          <Logo dark />
          <p className="mt-4 max-w-xs text-sm">Blog chia sẻ kiến thức marketing, case study và review chiến dịch quảng bá sản phẩm.</p>
        </div>
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div className="flex flex-col gap-2">
            <p className="font-semibold text-white">Khám phá</p>
            <Link to="/blog" className="hover:text-white">Tất cả bài viết</Link>
            <Link to="/category/seo" className="hover:text-white">SEO</Link>
            <Link to="/category/social-media" className="hover:text-white">Social Media</Link>
          </div>
          <div className="flex flex-col gap-2">
            <p className="font-semibold text-white">MarketPulse</p>
            <Link to="/about" className="hover:text-white">Giới thiệu</Link>
            <Link to="/contact" className="hover:text-white">Liên hệ</Link>
            <Link to="/contact" className="hover:text-white">Hợp tác quảng cáo</Link>
          </div>
        </div>
        <NewsletterForm variant="footer" />
      </div>
      <div className="border-t border-gray-800 py-5 text-center text-xs">© {new Date().getFullYear()} MarketPulse. Được tạo cho những câu chuyện đáng đọc.</div>
    </footer>
  );
}
