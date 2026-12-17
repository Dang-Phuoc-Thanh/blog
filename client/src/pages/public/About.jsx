import { Link } from 'react-router-dom';
import { BarChart3, Lightbulb, Users } from 'lucide-react';
import useDocumentMeta from '../../hooks/useDocumentMeta.js';

const values = [
  { icon: Lightbulb, title: 'Kiến thức thực chiến', text: 'Mỗi bài viết đều đi kèm ví dụ, số liệu và bước làm cụ thể.' },
  { icon: BarChart3, title: 'Case study có phân tích', text: 'Mổ xẻ chiến dịch thật: vì sao thành công, vì sao thất bại.' },
  { icon: Users, title: 'Cộng đồng marketer', text: 'Nơi người làm marketing trao đổi và cùng nhau tiến bộ.' },
];

export default function About() {
  useDocumentMeta({ title: 'Giới thiệu', description: 'Về MarketPulse - blog marketing sản phẩm.' });
  return (
    <div className="mx-auto max-w-5xl px-4 py-16 sm:px-6">
      <p className="text-sm font-semibold uppercase tracking-widest text-orange-500">Về chúng tôi</p>
      <h1 className="mt-3 max-w-3xl text-4xl font-extrabold leading-tight tracking-tight text-gray-900">
        MarketPulse — nhịp đập của marketing sản phẩm
      </h1>
      <p className="mt-6 max-w-3xl text-lg text-gray-600">
        MarketPulse là blog chia sẻ kiến thức marketing, case study và review các chiến dịch quảng bá sản phẩm.
        Chúng tôi tin rằng marketing tốt bắt đầu từ việc hiểu khách hàng và đo lường kỷ luật.
      </p>
      <div className="mt-12 grid gap-6 md:grid-cols-3">
        {values.map(({ icon: Icon, title, text }) => (
          <div key={title} className="rounded-2xl bg-white p-6 ring-1 ring-gray-100">
            <span className="grid h-11 w-11 place-items-center rounded-xl bg-orange-50 text-orange-500"><Icon size={22} /></span>
            <h3 className="mt-4 font-bold text-gray-900">{title}</h3>
            <p className="mt-2 text-sm text-gray-500">{text}</p>
          </div>
        ))}
      </div>
      <div className="mt-12 rounded-3xl bg-gray-900 p-8 text-white sm:flex sm:items-center sm:justify-between">
        <div>
          <h2 className="text-2xl font-bold">Muốn hợp tác cùng MarketPulse?</h2>
          <p className="mt-2 text-gray-400">Đặt quảng cáo, viết bài chuyên gia hoặc tài trợ nội dung.</p>
        </div>
        <Link to="/contact" className="mt-6 inline-block rounded-lg bg-orange-500 px-5 py-3 font-semibold hover:bg-orange-600 sm:mt-0">Liên hệ ngay</Link>
      </div>
    </div>
  );
}
