import AppRoutes from './routes/AppRoutes.jsx';

// App chỉ giữ vai trò "vỏ": mọi trang nằm trong src/pages, định tuyến nằm trong src/routes.
export default function App() {
  return <AppRoutes />;
}
