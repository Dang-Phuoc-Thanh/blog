import { useState } from 'react';
import { Mail } from 'lucide-react';
import useFetch from '../../hooks/useFetch.js';
import { getContacts, markContactRead } from '../../services/contactService.js';
import { formatDate } from '../../utils/formatDate.js';
import PageHeader from '../../components/admin/PageHeader.jsx';
import Loader from '../../components/common/Loader.jsx';
import EmptyState from '../../components/common/EmptyState.jsx';

export default function Contacts() {
  const { data: contacts, setData, loading } = useFetch(getContacts);
  const [selectedId, setSelectedId] = useState(null);
  const selected = contacts?.find((c) => c._id === selectedId);

  const openContact = async (contact) => {
    setSelectedId(contact._id);
    if (!contact.isRead) {
      await markContactRead(contact._id);
      setData(contacts.map((c) => (c._id === contact._id ? { ...c, isRead: true } : c)));
    }
  };

  if (loading) return <Loader />;
  const unread = contacts?.filter((c) => !c.isRead).length || 0;

  return (
    <>
      <PageHeader title="Hộp thư liên hệ" description={`${contacts?.length || 0} tin nhắn · ${unread} chưa đọc`} />
      {!contacts?.length ? <EmptyState title="Hộp thư trống" /> : (
        <div className="grid gap-6 lg:grid-cols-[380px_1fr]">
          <ul className="overflow-hidden rounded-2xl bg-white ring-1 ring-gray-100">
            {contacts.map((c) => (
              <li key={c._id}>
                <button onClick={() => openContact(c)} className={`w-full border-b border-gray-50 p-4 text-left transition hover:bg-gray-50 ${selectedId === c._id ? 'bg-orange-50' : ''}`}>
                  <div className="flex items-center justify-between">
                    <p className={`text-sm ${c.isRead ? 'text-gray-600' : 'font-bold text-gray-900'}`}>{c.name}</p>
                    {!c.isRead && <span className="h-2 w-2 rounded-full bg-orange-500" />}
                  </div>
                  <p className="mt-0.5 text-xs font-medium text-orange-600">{c.subject}</p>
                  <p className="mt-1 line-clamp-1 text-xs text-gray-500">{c.message}</p>
                </button>
              </li>
            ))}
          </ul>
          <div className="rounded-2xl bg-white p-6 ring-1 ring-gray-100">
            {selected ? (
              <>
                <p className="text-xs font-semibold uppercase text-orange-500">{selected.subject}</p>
                <h2 className="mt-1 text-xl font-bold">{selected.name}</h2>
                <p className="text-sm text-gray-500">{selected.email} · {formatDate(selected.createdAt)}</p>
                <p className="mt-6 whitespace-pre-line text-gray-700">{selected.message}</p>
                <a href={`mailto:${selected.email}?subject=Re: ${selected.subject}`} className="mt-6 inline-flex items-center gap-2 rounded-lg bg-orange-500 px-4 py-2.5 text-sm font-semibold text-white hover:bg-orange-600">
                  <Mail size={16} /> Trả lời qua email
                </a>
              </>
            ) : <p className="py-16 text-center text-gray-400">Chọn một tin nhắn để xem chi tiết</p>}
          </div>
        </div>
      )}
    </>
  );
}
