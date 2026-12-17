import { useState } from 'react';
import toast from 'react-hot-toast';
import { Mail, MapPin, Phone } from 'lucide-react';
import useDocumentMeta from '../../hooks/useDocumentMeta.js';
import { sendContact } from '../../services/contactService.js';
import Input from '../../components/common/Input.jsx';
import Button from '../../components/common/Button.jsx';

const empty = { name: '', email: '', subject: 'Hợp tác quảng cáo', message: '' };

export default function Contact() {
  useDocumentMeta({ title: 'Liên hệ', description: 'Liên hệ hoặc hợp tác quảng cáo với MarketPulse.' });
  const [form, setForm] = useState(empty);
  const [loading, setLoading] = useState(false);
  const set = (field) => (e) => setForm({ ...form, [field]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await sendContact(form);
      toast.success('Đã gửi! Chúng tôi sẽ phản hồi trong 24 giờ.');
      setForm(empty);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto grid max-w-6xl gap-10 px-4 py-16 sm:px-6 lg:grid-cols-[1fr_1.3fr]">
      <div>
        <p className="text-sm font-semibold uppercase tracking-widest text-orange-500">Liên hệ</p>
        <h1 className="mt-3 text-4xl font-extrabold tracking-tight text-gray-900">Hãy cùng trò chuyện</h1>
        <p className="mt-4 text-gray-600">Góp ý nội dung, hợp tác quảng cáo hay cần tư vấn chiến lược — để lại lời nhắn, chúng tôi sẽ liên hệ lại.</p>
        <ul className="mt-8 space-y-4 text-sm text-gray-700">
          <li className="flex items-center gap-3"><Mail size={18} className="text-orange-500" /> hello@marketpulse.vn</li>
          <li className="flex items-center gap-3"><Phone size={18} className="text-orange-500" /> 0909 000 000</li>
          <li className="flex items-center gap-3"><MapPin size={18} className="text-orange-500" /> TP. Hồ Chí Minh</li>
        </ul>
      </div>
      <form onSubmit={handleSubmit} className="space-y-4 rounded-3xl bg-white p-6 ring-1 ring-gray-100 sm:p-8">
        <div className="grid gap-4 sm:grid-cols-2">
          <Input label="Họ tên" required value={form.name} onChange={set('name')} />
          <Input label="Email" type="email" required value={form.email} onChange={set('email')} />
        </div>
        <Input label="Chủ đề" as="select" value={form.subject} onChange={set('subject')}>
          <option>Hợp tác quảng cáo</option>
          <option>Tư vấn chiến lược</option>
          <option>Góp ý nội dung</option>
          <option>Khác</option>
        </Input>
        <Input label="Nội dung" as="textarea" rows={6} required value={form.message} onChange={set('message')} />
        <Button loading={loading} className="w-full">Gửi lời nhắn</Button>
      </form>
    </div>
  );
}
