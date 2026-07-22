import { useEffect, useState } from 'react';
import { Container, Row, Col, Card, Table, ProgressBar, Badge, Spinner, Alert } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import examApi from '../api/examApi.js';

// Card so lieu tong quan
function StatCard({ label, value, sub, variant = 'primary' }) {
  return (
    <Card className="h-100 shadow-sm text-center">
      <Card.Body>
        <div className={`display-6 fw-bold text-${variant}`}>{value}</div>
        <div className="text-muted">{label}</div>
        {sub && <div className="small text-secondary mt-1">{sub}</div>}
      </Card.Body>
    </Card>
  );
}

function StatsPage() {
  const [stats, setStats] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    examApi
      .getStats()
      .then((data) => setStats(data.stats))
      .catch((err) => setError(err.message));
  }, []);

  if (error) {
    return (
      <Container className="py-5">
        <Alert variant="danger">{error}</Alert>
      </Container>
    );
  }

  if (!stats) {
    return (
      <Container className="text-center py-5">
        <Spinner animation="border" />
      </Container>
    );
  }

  if (stats.totalExams === 0) {
    return (
      <Container className="py-4">
        <h3 className="mb-4">📊 Thống kê học tập</h3>
        <Alert variant="info">
          Bạn chưa hoàn thành bài thi nào. <Link to="/exam">Thi thử ngay</Link> để xem thống kê!
        </Alert>
      </Container>
    );
  }

  return (
    <Container className="py-4">
      <h3 className="mb-4">📊 Thống kê học tập</h3>

      <Row xs={2} md={4} className="g-3 mb-4">
        <Col>
          <StatCard label="Lượt thi" value={stats.totalExams} variant="primary" />
        </Col>
        <Col>
          <StatCard
            label="Tỉ lệ đạt"
            value={`${stats.passRate}%`}
            sub={`${stats.passedCount}/${stats.totalExams} lần đạt`}
            variant="success"
          />
        </Col>
        <Col>
          <StatCard
            label="Điểm trung bình"
            value={`${stats.avgScore}/${stats.examTotal}`}
            variant="info"
          />
        </Col>
        <Col>
          <StatCard
            label="Điểm cao nhất"
            value={`${stats.bestScore}/${stats.examTotal}`}
            variant="warning"
          />
        </Col>
      </Row>

      {stats.weakestCategory && (
        <Alert variant="warning">
          💡 Chủ đề bạn cần cải thiện nhất: <strong>{stats.weakestCategory}</strong>
        </Alert>
      )}

      <Card className="shadow-sm">
        <Card.Header className="fw-semibold">Độ chính xác theo chủ đề</Card.Header>
        <Card.Body>
          <Table responsive className="align-middle mb-0">
            <thead>
              <tr>
                <th>Chủ đề</th>
                <th style={{ width: '45%' }}>Độ chính xác</th>
                <th className="text-center">Đúng/Tổng</th>
              </tr>
            </thead>
            <tbody>
              {stats.byCategory.map((c, idx) => (
                <tr key={c.category}>
                  <td>
                    {c.label}
                    {idx === 0 && (
                      <Badge bg="danger" className="ms-2">
                        Yếu nhất
                      </Badge>
                    )}
                  </td>
                  <td>
                    <ProgressBar
                      now={c.accuracy}
                      label={`${c.accuracy}%`}
                      variant={c.accuracy >= 80 ? 'success' : c.accuracy >= 60 ? 'warning' : 'danger'}
                    />
                  </td>
                  <td className="text-center">
                    {c.correct}/{c.total}
                  </td>
                </tr>
              ))}
            </tbody>
          </Table>
        </Card.Body>
      </Card>
    </Container>
  );
}

export default StatsPage;
