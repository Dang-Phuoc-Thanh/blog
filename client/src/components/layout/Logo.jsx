import { Link } from 'react-router-dom';
import { ChartNoAxesCombined } from 'lucide-react';

export default function Logo({ to = '/', subtitle, dark = false }) {
  return (
    <Link to={to} className="flex items-center gap-2.5" aria-label="MarketPulse trang chủ">
      <span className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-orange-400 to-orange-600 text-white shadow-md shadow-orange-500/30">
        <ChartNoAxesCombined size={20} strokeWidth={2.5} />
      </span>
      <span className={`text-lg font-extrabold tracking-tight ${dark ? 'text-white' : 'text-gray-900'}`}>
        Market<span className="text-orange-500">Pulse</span>
        {subtitle && <small className="block text-[10px] font-semibold tracking-widest text-gray-400">{subtitle}</small>}
      </span>
    </Link>
  );
}
