import toast from 'react-hot-toast';
import { Download } from 'lucide-react';
import useFetch from '../../hooks/useFetch.js';
import { exportSubscribers, getSubscribers } from '../../services/subscriberService.js';
import { formatDate } from '../../utils/formatDate.js';
import PageHeader from '../../components/admin/PageHeader.jsx';
import Loader from '../../components/common/Loader.jsx';
import Button from '../../components/common/Button.jsx';

export default function Subscribers() {
  const { data: subscribers, loading } = useFetch(getSubscribers);

  const handleExport = async () => {
    try {
      const blob = await exportSubscribers();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `subscribers-${new Date().toISOString().slice(0, 10)}.csv`;
      a.click();
      URL.revokeObjectURL(url);
    } catch (err) {
      toast.error(err.message);
    }
  };

  if (loading) return <Loader />;
  return (
    <>
      <PageHeader title="Đăng ký bản tin" description={`${subscribers?.length || 0} người đăng ký`}>
        <Button variant="secondary" onClick={handleExport}><Download size={16} /> Xuất CSV</Button>
      </PageHeader>
      <div className="overflow-hidden rounded-2xl bg-white ring-1 ring-gray-100">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-gray-100 text-xs uppercase tracking-wide text-gray-400">
            <tr><th className="p-4">#</th><th className="p-4">Email</th><th className="p-4">Ngày đăng ký</th></tr>
          </thead>
          <tbody>
            {subscribers?.map((s, i) => (
              <tr key={s._id} className="border-b border-gray-50">
                <td className="p-4 text-gray-400">{i + 1}</td>
                <td className="p-4 font-medium">{s.email}</td>
                <td className="p-4 text-gray-500">{formatDate(s.createdAt)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
