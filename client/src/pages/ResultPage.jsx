import { useEffect, useState } from 'react';
import { Container, Card, Button, Spinner, Alert, ProgressBar } from 'react-bootstrap';
import { Link, useParams } from 'react-router-dom';
import examApi from '../api/examApi.js';
import QuestionCard from '../components/QuestionCard.jsx';

function ResultPage() {
  const { id } = useParams();
  const [attempt, setAttempt] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    examApi
      .getById(id)
      .then((data) => setAttempt(data.attempt))
      .catch((err) => setError(err.message));
  }, [id]);

  if (error) {
    return (
      <Container className="py-5">
        <Alert variant="danger">{error}</Alert>
      </Container>
    );
  }

  if (!attempt) {
    return (
      <Container className="text-center py-5">
        <Spinner animation="border" />
      </Container>
    );
  }

  const percent = Math.round((attempt.score / attempt.total) * 100);

  return (
    <Container className="py-4" style={{ maxWidth: 860 }}>
      <Card className="text-center shadow-sm mb-4">
        <Card.Body className="p-4">
          {attempt.passed ? (
            <>
              <h1 className="text-success">🎉 ĐẠT</h1>
              <p className="lead">Chúc mừng! Bạn đã vượt qua bài thi.</p>
            </>
          ) : (
            <>
              <h1 className="text-danger">❌ KHÔNG ĐẠT</h1>
              <p className="lead">
                {attempt.failedByCritical
                  ? 'Bạn đã trả lời sai câu điểm liệt.'
                  : `Bạn cần đúng tối thiểu ${attempt.passScore}/${attempt.total} câu.`}
              </p>
            </>
          )}
          <h3>
            {attempt.score}/{attempt.total} câu đúng
          </h3>
          <ProgressBar
            now={percent}
            label={`${percent}%`}
            variant={attempt.passed ? 'success' : 'danger'}
            className="my-3"
            style={{ height: 24 }}
          />
          <div className="d-flex gap-2 justify-content-center">
            <Button as={Link} to="/exam" variant="primary">
              Thi lại
            </Button>
            <Button as={Link} to="/history" variant="outline-secondary">
              Xem lịch sử
            </Button>
          </div>
        </Card.Body>
      </Card>

      <h4 className="mb-3">Xem lại bài làm</h4>
      {attempt.answers.map((item, idx) => (
        <QuestionCard
          key={item.question._id}
          question={item.question}
          index={idx}
          selectedIndex={item.selectedIndex}
          showResult
        />
      ))}
    </Container>
  );
}

export default ResultPage;
