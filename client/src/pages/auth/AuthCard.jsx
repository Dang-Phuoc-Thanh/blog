export default function AuthCard({ title, subtitle, children }) {
  return (
    <div className="grid min-h-[75vh] place-items-center px-4 py-12">
      <div className="w-full max-w-md rounded-3xl bg-white p-8 shadow-sm ring-1 ring-gray-100">
        <h1 className="text-2xl font-extrabold tracking-tight text-gray-900">{title}</h1>
        <p className="mb-6 mt-1 text-sm text-gray-500">{subtitle}</p>
        {children}
      </div>
    </div>
  );
}
