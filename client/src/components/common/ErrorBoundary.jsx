import { Component } from 'react';

// Bắt lỗi JavaScript khi render để hiện thông báo thay vì trang trắng.
// (Error Boundary bắt buộc viết bằng class component — React chưa có hook tương đương.)
export default class ErrorBoundary extends Component {
  state = { error: null };

  static getDerivedStateFromError(error) {
    return { error };
  }

  componentDidCatch(error, info) {
    console.error('Lỗi giao diện:', error, info.componentStack);
  }

  render() {
    if (!this.state.error) return this.props.children;
    return (
      <div className="grid min-h-[50vh] place-items-center px-4 py-16 text-center">
        <div className="max-w-md">
          <p className="text-5xl">⚠️</p>
          <h1 className="mt-4 text-2xl font-bold text-gray-900">Đã có lỗi xảy ra</h1>
          <p className="mt-2 text-gray-500">Trang này gặp sự cố khi hiển thị. Bạn thử tải lại, nếu vẫn lỗi hãy quay về trang chủ.</p>
          {import.meta.env.DEV && (
            <pre className="mt-4 max-h-40 overflow-auto rounded-lg bg-gray-100 p-3 text-left text-xs text-red-600">{String(this.state.error?.message || this.state.error)}</pre>
          )}
          <div className="mt-6 flex justify-center gap-3">
            <button onClick={() => window.location.reload()} className="rounded-lg bg-orange-500 px-5 py-2.5 font-semibold text-white hover:bg-orange-600">Tải lại trang</button>
            <a href="/" className="rounded-lg border border-gray-200 bg-white px-5 py-2.5 font-semibold text-gray-700 hover:border-orange-300">Về trang chủ</a>
          </div>
        </div>
      </div>
    );
  }
}
