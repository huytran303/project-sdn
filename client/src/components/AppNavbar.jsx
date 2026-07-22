import { Navbar, Nav, Container, Button, Badge } from 'react-bootstrap';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

function AppNavbar() {
  const { user, logout, active } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const handleNotificationClick = (e) => {
    if (active) {
      e.preventDefault();
      alert(`Bạn đang có một bài thi chưa hoàn thành. Hãy tiếp tục làm bài thi hoặc nộp bài!`);
    }
  }

  return (
    <Navbar bg="dark" data-bs-theme="dark" expand="lg" sticky="top">
      <Container>
        <Navbar.Brand as={Link} to="/">
          🏍️ Ôn Thi GPLX A1
        </Navbar.Brand>
        <Navbar.Toggle aria-controls="main-nav" />
        <Navbar.Collapse id="main-nav">
          <Nav className="me-auto">
            {user && (user.role === 'admin' ? (
              <Nav.Link as={NavLink} to="/admin/questions">
                Quản lý câu hỏi <Badge bg="warning" text="dark">Admin</Badge>
              </Nav.Link>
            ) : (
              <>
                <Nav.Link as={NavLink} to="/practice" onClick={handleNotificationClick}>
                  Ôn tập
                </Nav.Link>
                {/* <Nav.Link as={NavLink} to="/saved" onClick={handleNotificationClick}>
                  Câu đã lưu
                </Nav.Link> */}
                <Nav.Link as={NavLink} to="/exam" onClick={handleNotificationClick}>
                  Thi thử
                </Nav.Link>
                <Nav.Link as={NavLink} to="/history" onClick={handleNotificationClick}>
                  Lịch sử thi
                </Nav.Link>
              </>
            ))}
          </Nav>
          <Nav>
            {user ? (
              <>
                <Navbar.Text className="me-3">
                  Xin chào, <strong>{user.username}</strong>
                </Navbar.Text>
                <Button variant="outline-light" size="sm" onClick={handleLogout}>
                  Đăng xuất
                </Button>
              </>
            ) : (
              <>
                <Nav.Link as={NavLink} to="/login">Đăng nhập</Nav.Link>
                <Nav.Link as={NavLink} to="/register">Đăng ký</Nav.Link>
              </>
            )}
          </Nav>
        </Navbar.Collapse>
      </Container>
    </Navbar>
  );
}

export default AppNavbar;
