import toast from 'react-hot-toast';
import { Link2 } from 'lucide-react';

export default function ShareButtons({ title }) {
  const url = window.location.href;
  const encoded = encodeURIComponent(url);
  const links = [
    { name: 'Facebook', href: `https://www.facebook.com/sharer/sharer.php?u=${encoded}`, className: 'bg-[#1877F2]' },
    { name: 'X', href: `https://twitter.com/intent/tweet?url=${encoded}&text=${encodeURIComponent(title)}`, className: 'bg-black' },
    { name: 'LinkedIn', href: `https://www.linkedin.com/sharing/share-offsite/?url=${encoded}`, className: 'bg-[#0A66C2]' },
  ];

  const copy = async () => {
    await navigator.clipboard.writeText(url);
    toast.success('Đã sao chép liên kết');
  };

  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="text-sm font-medium text-gray-500">Chia sẻ:</span>
      {links.map((l) => (
        <a key={l.name} href={l.href} target="_blank" rel="noopener noreferrer" className={`rounded-full px-3 py-1.5 text-xs font-semibold text-white hover:opacity-90 ${l.className}`}>
          {l.name}
        </a>
      ))}
      <button onClick={copy} className="flex items-center gap-1 rounded-full bg-gray-100 px-3 py-1.5 text-xs font-semibold text-gray-700 hover:bg-gray-200">
        <Link2 size={13} /> Copy link
      </button>
    </div>
  );
}
