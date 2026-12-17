import { useState } from 'react';
import toast from 'react-hot-toast';
import { Mail } from 'lucide-react';
import { subscribe } from '../../services/subscriberService.js';

// variant="footer" (nền tối) | "card" (cuối bài viết)
export default function NewsletterForm({ variant = 'card' }) {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await subscribe(email);
      toast.success('Đăng ký thành công! Hẹn gặp bạn trong hộp thư.');
      setEmail('');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  const dark = variant === 'footer';
  return (
    <div className={dark ? '' : 'rounded-2xl bg-orange-50 p-6 ring-1 ring-orange-100'}>
      <div className="mb-3 flex items-center gap-2">
        <Mail size={18} className="text-orange-500" />
        <h3 className={`font-bold ${dark ? 'text-white' : 'text-gray-900'}`}>Nhận bản tin marketing mỗi tuần</h3>
      </div>
      <p className={`mb-4 text-sm ${dark ? 'text-gray-400' : 'text-gray-600'}`}>Case study, xu hướng và công cụ mới — gửi thẳng vào hộp thư của bạn.</p>
      <form onSubmit={handleSubmit} className="flex flex-col gap-2 sm:flex-row">
        <input
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="email@cuaban.com"
          aria-label="Email nhận bản tin"
          className={`flex-1 rounded-lg px-3.5 py-2.5 text-sm outline-none focus:ring-2 focus:ring-orange-400 ${dark ? 'bg-gray-800 text-white placeholder:text-gray-500' : 'border border-gray-200 bg-white'}`}
        />
        <button disabled={loading} className="rounded-lg bg-orange-500 px-4 py-2.5 text-sm font-semibold text-white hover:bg-orange-600 disabled:opacity-60">
          {loading ? 'Đang gửi...' : 'Đăng ký'}
        </button>
      </form>
    </div>
  );
}
