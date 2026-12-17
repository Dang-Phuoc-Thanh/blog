const variants = {
  primary: 'bg-orange-500 text-white hover:bg-orange-600 shadow-sm shadow-orange-500/30',
  secondary: 'bg-white text-gray-700 border border-gray-200 hover:border-orange-300 hover:text-orange-600',
  danger: 'bg-red-50 text-red-600 hover:bg-red-100',
  ghost: 'text-gray-600 hover:bg-gray-100',
};

export default function Button({ variant = 'primary', className = '', loading, children, ...props }) {
  return (
    <button
      className={`inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-60 ${variants[variant]} ${className}`}
      disabled={loading || props.disabled}
      {...props}
    >
      {loading && <span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />}
      {children}
    </button>
  );
}
