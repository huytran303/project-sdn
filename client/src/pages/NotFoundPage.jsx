import { Container, Button } from 'react-bootstrap';
import { Link } from 'react-router-dom';

function NotFoundPage() {
  return (
    <Container className="text-center py-5">
      <h1 className="display-1 fw-bold text-primary">404</h1>
      <h3 className="mb-3">Không tìm thấy trang</h3>
      <p className="text-muted mb-4">
        Đường dẫn bạn truy cập không tồn tại hoặc đã bị di chuyển.
      </p>
      <Button as={Link} to="/" variant="primary">
        ← Về trang chủ
      </Button>
    </Container>
  );
}

export default NotFoundPage;
