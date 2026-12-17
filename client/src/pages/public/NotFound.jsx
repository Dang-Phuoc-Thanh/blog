import { Link } from 'react-router-dom';
import useDocumentMeta from '../../hooks/useDocumentMeta.js';

export default function NotFound() {
  useDocumentMeta({ title: 'Không tìm thấy trang' });
  return (
    <div className="grid min-h-[60vh] place-items-center px-4 text-center">
      <div>
        <p className="text-8xl font-extrabold text-orange-500">404</p>
        <h1 className="mt-4 text-2xl font-bold text-gray-900">Không tìm thấy trang</h1>
        <p className="mt-2 text-gray-500">Trang bạn tìm có thể đã bị xoá hoặc đổi địa chỉ.</p>
        <Link to="/" className="mt-6 inline-block rounded-lg bg-orange-500 px-5 py-2.5 font-semibold text-white hover:bg-orange-600">Về trang chủ</Link>
      </div>
    </div>
  );
}
