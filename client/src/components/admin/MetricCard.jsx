import useCountUp from '../../hooks/useCountUp.js';

const tones = {
  orange: 'bg-orange-50 text-orange-500',
  violet: 'bg-violet-50 text-violet-500',
  green: 'bg-emerald-50 text-emerald-500',
  blue: 'bg-blue-50 text-blue-500',
  rose: 'bg-rose-50 text-rose-500',
};

// value là số; format quyết định cách hiển thị (VD formatNumber → 12.8K). Số chạy khi value đổi.
export default function MetricCard({ title, value = 0, format = (n) => n.toLocaleString('vi-VN'), note, icon: Icon, tone = 'orange', index = 0 }) {
  const animated = useCountUp(value);
  return (
    <div
      className="animate-[rise-in_.5s_ease-out_both] rounded-2xl bg-white p-5 ring-1 ring-gray-100 transition duration-300 hover:-translate-y-1 hover:shadow-md"
      style={{ animationDelay: `${index * 70}ms` }}
    >
      <span className={`grid h-10 w-10 place-items-center rounded-xl ${tones[tone]}`}><Icon size={20} /></span>
      <p className="mt-4 text-sm text-gray-500">{title}</p>
      <p className="mt-1 text-2xl font-extrabold tabular-nums tracking-tight text-gray-900">{format(Math.round(animated))}</p>
      {note && <p className="mt-1 text-xs text-gray-400">{note}</p>}
    </div>
  );
}
