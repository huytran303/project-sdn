import { Card, Form, Badge, Alert, Button } from 'react-bootstrap';

/**
 * Hien thi 1 cau hoi trac nghiem.
 * - showResult=false: che do lam bai (chi chon dap an)
 * - showResult=true: hien dap an dung/sai + giai thich
 * - onToggleBookmark: neu truyen vao thi hien nut ⭐ danh dau cau hoi
 */
function QuestionCard({
  question,
  index,
  selectedIndex,
  onSelect,
  showResult = false,
  bookmarked = false,
  onToggleBookmark,
}) {
  const getOptionVariant = (optIdx) => {
    if (!showResult) return '';
    if (optIdx === question.correctIndex) return 'text-success fw-bold';
    if (optIdx === selectedIndex && optIdx !== question.correctIndex) return 'text-danger';
    return '';
  };

  return (
    <Card className="mb-3 shadow-sm">
      <Card.Header className="d-flex justify-content-between align-items-center">
        <span className="fw-semibold">Câu {index + 1}</span>
        <span className="d-flex align-items-center gap-2">
          {question.isCritical && <Badge bg="danger">Câu điểm liệt</Badge>}
          {onToggleBookmark && (
            <Button
              variant={bookmarked ? 'warning' : 'outline-secondary'}
              size="sm"
              title={bookmarked ? 'Bỏ lưu câu hỏi' : 'Lưu câu hỏi để ôn lại'}
              onClick={() => onToggleBookmark(question._id)}
            >
              {bookmarked ? '★ Đã lưu' : '☆ Lưu'}
            </Button>
          )}
        </span>
      </Card.Header>
      <Card.Body>
        <Card.Text className="fs-6 fw-medium">{question.content}</Card.Text>
        <Form>
          {question.options.map((opt, optIdx) => (
            <Form.Check
              key={optIdx}
              type="radio"
              id={`q-${question._id}-opt-${optIdx}`}
              name={`q-${question._id}`}
              label={<span className={getOptionVariant(optIdx)}>{`${optIdx + 1}. ${opt}`}</span>}
              checked={selectedIndex === optIdx}
              disabled={showResult}
              onChange={() => onSelect?.(optIdx)}
              className="mb-2"
            />
          ))}
        </Form>
        {showResult && question.explanation && (
          <Alert variant="info" className="mt-2 mb-0">
            <strong>Giải thích:</strong> {question.explanation}
          </Alert>
        )}
      </Card.Body>
    </Card>
  );
}

export default QuestionCard;
