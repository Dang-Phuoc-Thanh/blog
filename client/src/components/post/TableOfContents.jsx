export default function TableOfContents({ headings }) {
  if (!headings?.length) return null;
  return (
    <nav className="rounded-2xl bg-white p-5 ring-1 ring-gray-100" aria-label="Mục lục">
      <h3 className="mb-3 text-sm font-bold uppercase tracking-wide text-gray-900">Mục lục</h3>
      <ol className="space-y-2 text-sm">
        {headings.map((h) => (
          <li key={h.id} className={h.level === 3 ? 'pl-4' : ''}>
            <a href={`#${h.id}`} className="text-gray-600 hover:text-orange-600">{h.text}</a>
          </li>
        ))}
      </ol>
    </nav>
  );
}
