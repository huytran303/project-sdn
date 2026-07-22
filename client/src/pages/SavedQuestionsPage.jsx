import { useEffect, useState } from 'react';
import { Container, Spinner, Alert } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import questionApi from '../api/questionApi.js';
import QuestionCard from '../components/QuestionCard.jsx';

// Trang xem lai cac cau hoi da danh dau - hien san dap an + giai thich de on lai
function SavedQuestionsPage() {
  const [questions, setQuestions] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    questionApi
      .getBookmarks()
      .then((data) => setQuestions(data.questions))
      .catch((err) => setError(err.message));
  }, []);

  const handleRemove = async (questionId) => {
    const prev = questions;
    setQuestions((qs) => qs.filter((q) => q._id !== questionId)); // bo khoi danh sach ngay
    try {
      await questionApi.removeBookmark(questionId);
    } catch {
      setQuestions(prev); // rollback neu loi
    }
  };

  if (error) {
    return (
      <Container className="py-5">
        <Alert variant="danger">{error}</Alert>
      </Container>
    );
  }

  if (!questions) {
    return (
      <Container className="text-center py-5">
        <Spinner animation="border" />
      </Container>
    );
  }

  return (
    <Container className="py-4">
      <h3 className="mb-4">⭐ Câu hỏi đã lưu ({questions.length})</h3>

      {questions.length === 0 ? (
        <Alert variant="info">
          Bạn chưa lưu câu hỏi nào. Vào <Link to="/practice">Ôn tập</Link> và bấm ☆ Lưu ở góc mỗi
          câu để dành ôn lại sau.
        </Alert>
      ) : (
        questions.map((q, idx) => (
          <QuestionCard
            key={q._id}
            question={q}
            index={idx}
            selectedIndex={q.correctIndex}
            showResult
            bookmarked
            onToggleBookmark={handleRemove}
          />
        ))
      )}
    </Container>
  );
}

export default SavedQuestionsPage;
