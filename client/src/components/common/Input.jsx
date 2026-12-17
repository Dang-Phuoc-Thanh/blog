// Ô nhập có nhãn. as="textarea" | "select" để đổi loại.
export default function Input({ label, as: Tag = 'input', className = '', children, ...props }) {
  return (
    <label className={`block ${className}`}>
      {label && <span className="mb-1.5 block text-sm font-medium text-gray-700">{label}</span>}
      <Tag
        className="w-full rounded-lg border border-gray-200 bg-white px-3.5 py-2.5 text-sm outline-none transition placeholder:text-gray-400 focus:border-orange-400 focus:ring-4 focus:ring-orange-100"
        {...props}
      >
        {children}
      </Tag>
    </label>
  );
}
