import { useEffect, useState } from 'react';
import { Container, Row, Col, Form, Spinner, Alert } from 'react-bootstrap';
import { useSearchParams } from 'react-router-dom';
import questionApi from '../api/questionApi.js';
import QuestionCard from '../components/QuestionCard.jsx';
import PaginationBar from '../components/PaginationBar.jsx';

// Che do on tap: chon dap an la thay ket qua + giai thich ngay
function PracticePage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const category = searchParams.get('category') || '';
  const page = parseInt(searchParams.get('page')) || 1;

  const [categories, setCategories] = useState([]);
  const [questions, setQuestions] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [answers, setAnswers] = useState({}); // { questionId: selectedIndex }
  const [bookmarkedIds, setBookmarkedIds] = useState(new Set()); // id cac cau da luu
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    questionApi.getCategories().then((data) => setCategories(data.categories)).catch(() => {});
    questionApi
      .getBookmarks()
      .then((data) => setBookmarkedIds(new Set(data.questions.map((q) => q._id))))
      .catch(() => {});
  }, []);

  const handleToggleBookmark = async (questionId) => {
    const isSaved = bookmarkedIds.has(questionId);
    // cap nhat UI truoc cho muot, rollback neu loi
    setBookmarkedIds((prev) => {
      const next = new Set(prev);
      isSaved ? next.delete(questionId) : next.add(questionId);
      return next;
    });
    try {
      isSaved
        ? await questionApi.removeBookmark(questionId)
        : await questionApi.addBookmark(questionId);
    } catch {
      setBookmarkedIds((prev) => {
        const next = new Set(prev);
        isSaved ? next.add(questionId) : next.delete(questionId);
        return next;
      });
    }
  };

  useEffect(() => {
    setLoading(true);
    setError('');
    questionApi
      .getAll({ category: category || undefined, page, limit: 10 })
      .then((data) => {
        setQuestions(data.questions);
        setPagination(data.pagination);
        setAnswers({});
        window.scrollTo(0, 0);
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [category, page]);

  const handleCategoryChange = (e) => {
    const params = {};
    if (e.target.value) params.category = e.target.value;
    setSearchParams(params);
  };

  const handlePageChange = (newPage) => {
    const params = { page: newPage };
    if (category) params.category = category;
    setSearchParams(params);
  };

  return (
    <Container className="py-4">
      <Row className="align-items-center mb-4">
        <Col md={6}>
          <h3 className="mb-0">📚 Ôn tập câu hỏi</h3>
        </Col>
        <Col md={6}>
          <Form.Select value={category} onChange={handleCategoryChange}>
            <option value="">Tất cả chủ đề</option>
            {categories.map((cat) => (
              <option key={cat.key} value={cat.key}>
                {cat.label} ({cat.questionCount} câu)
              </option>
            ))}
          </Form.Select>
        </Col>
      </Row>

      {loading && (
        <div className="text-center py-5">
          <Spinner animation="border" />
        </div>
      )}
      {error && <Alert variant="danger">{error}</Alert>}
      {!loading && !error && questions.length === 0 && (
        <Alert variant="warning">Chưa có câu hỏi nào. Hãy chạy seed dữ liệu ở backend.</Alert>
      )}

      {!loading &&
        questions.map((q, idx) => (
          <QuestionCard
            key={q._id}
            question={q}
            index={(page - 1) * 10 + idx}
            selectedIndex={answers[q._id] ?? null}
            onSelect={(optIdx) => setAnswers((prev) => ({ ...prev, [q._id]: optIdx }))}
            showResult={answers[q._id] !== undefined}
            bookmarked={bookmarkedIds.has(q._id)}
            onToggleBookmark={handleToggleBookmark}
          />
        ))}

      <PaginationBar
        page={page}
        totalPages={pagination?.totalPages || 1}
        onChange={handlePageChange}
      />
    </Container>
  );
}

export default PracticePage;
