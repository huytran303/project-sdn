import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { Container, Spinner } from 'react-bootstrap';
import { useAuth } from '../context/AuthContext.jsx';

function ProtectedRoute({ adminOnly = false, userOnly = false }) {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <Container className="text-center py-5">
        <Spinner animation="border" />
      </Container>
    );
  }

  // Chua dang nhap -> bat buoc ve trang dang nhap
  if (!user) {
    return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  }

  // Trang danh cho admin: user thuong khong duoc vao
  if (adminOnly && user.role !== 'admin') {
    return <Navigate to="/" replace />;
  }

  // Trang hoc/thi: admin khong duoc vao (admin chi quan ly)
  if (userOnly && user.role === 'admin') {
    return <Navigate to="/admin/questions" replace />;
  }

  return <Outlet />;
}

export default ProtectedRoute;
