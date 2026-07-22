import { useEffect, useState } from 'react';
import { Container, Table, Badge, Button, Spinner, Alert } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import examApi from '../api/examApi.js';

function HistoryPage() {
  const [attempts, setAttempts] = useState(null);
  const [active, setActive] = useState(null); // bai thi dang lam do dang
  const [error, setError] = useState('');

  useEffect(() => {
    examApi
      .getHistory()
      .then((data) => setAttempts(data.attempts))
      .catch((err) => setError(err.message));
    examApi
      .getActive()
      .then((data) => setActive(data.attempt))
      .catch(() => {});
  }, []);

  if (error) {
    return (
      <Container className="py-5">
        <Alert variant="danger">{error}</Alert>
      </Container>
    );
  }

  if (!attempts) {
    return (
      <Container className="text-center py-5">
        <Spinner animation="border" />
      </Container>
    );
  }

  return (
    <Container className="py-4">
      <h3 className="mb-4">📋 Lịch sử thi thử</h3>

      {active && (
        <Alert variant="warning" className="d-flex justify-content-between align-items-center flex-wrap gap-2">
          <span>
            ⏳ Bạn có <strong>một bài thi chưa nộp</strong>
            {active.startedAt && ` (bắt đầu lúc ${new Date(active.startedAt).toLocaleString('vi-VN')})`}.
          </span>
          <Button as={Link} to="/exam" variant="warning" size="sm" className="fw-semibold">
            Tiếp tục bài thi →
          </Button>
        </Alert>
      )}

      {attempts.length === 0 ? (
        <Alert variant="info">
          Bạn chưa có bài thi nào. <Link to="/exam">Bắt đầu thi thử ngay</Link>!
        </Alert>
      ) : (
        <Table striped hover responsive className="align-middle">
          <thead>
            <tr>
              <th>#</th>
              <th>Ngày thi</th>
              <th>Điểm</th>
              <th>Kết quả</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {attempts.map((a, idx) => (
              <tr key={a._id}>
                <td>{idx + 1}</td>
                <td>{new Date(a.submittedAt).toLocaleString('vi-VN')}</td>
                <td>
                  <strong>
                    {a.score}/{a.total}
                  </strong>
                </td>
                <td>
                  {a.passed ? (
                    <Badge bg="success">ĐẠT</Badge>
                  ) : (
                    <Badge bg="danger">
                      {a.failedByCritical ? 'TRƯỢT (điểm liệt)' : 'KHÔNG ĐẠT'}
                    </Badge>
                  )}
                </td>
                <td>
                  <Button as={Link} to={`/result/${a._id}`} size="sm" variant="outline-primary">
                    Xem lại
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </Table>
      )}
    </Container>
  );
}

export default HistoryPage;
