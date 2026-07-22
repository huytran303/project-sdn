import { useEffect, useState } from 'react';
import { Container, Row, Col, Card, Button } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import questionApi from '../api/questionApi.js';

function HomePage() {
  const [categories, setCategories] = useState([]);

  useEffect(() => {
    questionApi
      .getCategories()
      .then((data) => setCategories(data.categories))
      .catch(() => setCategories([]));
  }, []);

  return (
    <>
      <div className="bg-primary text-white py-5">
        <Container className="text-center py-4">
          <h1 className="fw-bold">Ôn Luyện Thi Bằng Lái Xe Máy A1</h1>
          <p className="lead mb-4">
            Đề thi 25 câu · 19 phút · Đạt từ 21/25 câu · Không sai câu điểm liệt
          </p>
          <div className="d-flex gap-3 justify-content-center">
            <Button as={Link} to="/exam" variant="warning" size="lg">
              🎯 Thi thử ngay
            </Button>
            <Button as={Link} to="/practice" variant="outline-light" size="lg">
              📚 Ôn tập theo chủ đề
            </Button>
          </div>
        </Container>
      </div>

      <Container className="py-5">
        <h3 className="mb-4 text-center">Các chủ đề ôn tập</h3>
        <Row xs={1} md={2} lg={3} className="g-4">
          {categories.map((cat) => (
            <Col key={cat.key}>
              <Card className="h-100 shadow-sm">
                <Card.Body className="d-flex flex-column">
                  <Card.Title>{cat.label}</Card.Title>
                  <Card.Text className="text-muted">{cat.questionCount} câu hỏi</Card.Text>
                  <Button
                    as={Link}
                    to={`/practice?category=${cat.key}`}
                    variant="outline-primary"
                    className="mt-auto"
                  >
                    Ôn tập ngay
                  </Button>
                </Card.Body>
              </Card>
            </Col>
          ))}
        </Row>
      </Container>
    </>
  );
}

export default HomePage;
