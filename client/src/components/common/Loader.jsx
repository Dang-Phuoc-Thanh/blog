export default function Loader({ fullScreen = false }) {
  return (
    <div className={`grid place-items-center ${fullScreen ? 'min-h-screen' : 'py-16'}`}>
      <span className="h-9 w-9 animate-spin rounded-full border-4 border-orange-200 border-t-orange-500" aria-label="Đang tải" />
    </div>
  );
}
