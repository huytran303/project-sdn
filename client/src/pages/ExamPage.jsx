import { useCallback, useEffect, useRef, useState } from 'react';
import { Container, Row, Col, Card, Button, Badge, Spinner, Alert, Modal } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import examApi from '../api/examApi.js';
import QuestionCard from '../components/QuestionCard.jsx';
import { useAuth } from '../context/AuthContext.jsx';

const formatTime = (seconds) => {
  const m = String(Math.floor(seconds / 60)).padStart(2, '0');
  const s = String(seconds % 60).padStart(2, '0');
  return `${m}:${s}`;
};

// Thoi gian con lai tinh tu startedAt cua server (reload van dung)
const computeTimeLeft = (startedAt, durationMinutes) => {
  const elapsed = Math.floor((Date.now() - new Date(startedAt).getTime()) / 1000);
  return Math.max(0, durationMinutes * 60 - elapsed);
};

// Luu dap an da chon theo tung bai thi de reload khoi phuc lai
const answersKey = (attemptId) => `exam-answers-${attemptId}`;
const loadAnswers = (attemptId) => {
  try {
    const raw = localStorage.getItem(answersKey(attemptId));
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
};

// Danh dau (bookmark) cau hoi de xem lai truoc khi nop - chi luu tam trong localStorage
const flagsKey = (attemptId) => `exam-flags-${attemptId}`;
const loadFlags = (attemptId) => {
  try {
    const raw = localStorage.getItem(flagsKey(attemptId));
    return new Set(raw ? JSON.parse(raw) : []);
  } catch {
    return new Set();
  }
};

// Nhan cho nut danh dau luc thi (khac voi "Luu" o che do on tap)
const EXAM_FLAG_LABELS = {
  on: 'Đã đánh dấu',
  off: 'Đánh dấu',
  titleOn: 'Bỏ đánh dấu câu hỏi',
  titleOff: 'Đánh dấu để xem lại trước khi nộp',
};

function ExamPage() {
  const navigate = useNavigate();
  const [exam, setExam] = useState(null);
  const [answers, setAnswers] = useState({}); // { questionId: selectedIndex }
  const [flagged, setFlagged] = useState(new Set());
  const [current, setCurrent] = useState(0);
  const [timeLeft, setTimeLeft] = useState(0);
  const [error, setError] = useState('');
  const [showConfirm, setShowConfirm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [starting, setStarting] = useState(false);
  const [checking, setChecking] = useState(true); // dang kiem tra bai do dang
  const [resumed, setResumed] = useState(false); // co khoi phuc bai cu khong
  const { setActive } = useAuth();
  const submittedRef = useRef(false);

  // Vao lam bai: nap de + dap an da luu + thoi gian con lai (theo server)
  const enterExam = useCallback((data) => {
    setExam(data);
    setAnswers(loadAnswers(data.attemptId));
    setFlagged(loadFlags(data.attemptId));
    setTimeLeft(computeTimeLeft(data.startedAt, data.durationMinutes));
    setActive(data); // danh dau "dang co bai thi" de navbar chan chuyen trang
  }, [setActive]);

  // Bat/tat danh dau 1 cau hoi (chi luu tam, khong gui len server)
  const toggleFlag = useCallback((questionId) => {
    setFlagged((prev) => {
      const next = new Set(prev);
      next.has(questionId) ? next.delete(questionId) : next.add(questionId);
      return next;
    });
  }, []);

  const handleSubmit = useCallback(async () => {
    if (submittedRef.current || !exam) return;
    submittedRef.current = true;
    setSubmitting(true);
    try {
      const payload = Object.entries(answers).map(([questionId, selectedIndex]) => ({
        questionId,
        selectedIndex,
      }));
      const result = await examApi.submit(exam.attemptId, payload);
      setActive(null);
      localStorage.removeItem(answersKey(exam.attemptId)); // don dap an da luu
      localStorage.removeItem(flagsKey(exam.attemptId)); // don cac cau da danh dau
      navigate(`/result/${result.attemptId}`);
    } catch (err) {
      submittedRef.current = false;
      setError(err.message);
      setSubmitting(false);
    }
  }, [exam, answers, navigate]);

  // Khi vao trang: kiem tra co bai thi do dang khong de khoi phuc
  useEffect(() => {
    examApi
      .getActive()
      .then((data) => {
        if (data.attempt?.questions?.length) {
          enterExam(data.attempt);
          setResumed(true);
        }
      })
      .catch(() => { })
      .finally(() => setChecking(false));
  }, [enterExam]);

  // Chi tao de thi khi nguoi dung bam "Bat dau thi"
  const handleStart = async () => {
    setStarting(true);
    setError('');
    try {
      const data = await examApi.create();
      if (!data.questions?.length) {
        setError('Không tạo được đề thi. Vui lòng thử lại.');
        setStarting(false);
        return;
      }
      enterExam(data);
    } catch (err) {
      setError(err.message);
      setStarting(false);
    }
  };

  // Luu dap an moi khi thay doi de reload con khoi phuc
  useEffect(() => {
    if (!exam) return;
    localStorage.setItem(answersKey(exam.attemptId), JSON.stringify(answers));
  }, [answers, exam]);

  // Luu cac cau da danh dau de reload con giu nguyen
  useEffect(() => {
    if (!exam) return;
    localStorage.setItem(flagsKey(exam.attemptId), JSON.stringify([...flagged]));
  }, [flagged, exam]);

  // Canh bao khi roi trang luc dang thi do (F5, dong tab, chuyen URL ngoai app)
  useEffect(() => {
    if (!exam) return undefined;
    const handleBeforeUnload = (e) => {
      if (submittedRef.current) return;
      e.preventDefault();
      e.returnValue = '';
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [exam]);

  // Dem nguoc thoi gian, het gio tu dong nop bai
  useEffect(() => {
    if (!exam || submittedRef.current) return;
    if (timeLeft <= 0) {
      handleSubmit();
      return;
    }
    const timer = setTimeout(() => setTimeLeft((t) => t - 1), 1000);
    return () => clearTimeout(timer);
  }, [timeLeft, exam, handleSubmit]);

  // Dang kiem tra bai thi do dang (tranh nhap nhay man xac nhan)
  if (checking) {
    return (
      <Container className="text-center py-5">
        <Spinner animation="border" />
        <p className="mt-2">Đang kiểm tra...</p>
      </Container>
    );
  }

  // Man xac nhan truoc khi bat dau lam bai
  if (!exam) {
    return (
      <Container className="py-5" style={{ maxWidth: 640 }}>
        <Card className="shadow-sm text-center">
          <Card.Body className="p-4 p-md-5">
            <div className="display-5 mb-3">🎯</div>
            <h3 className="mb-3">Thi thử bằng lái xe máy A1</h3>
            {error && <Alert variant="danger">{error}</Alert>}
            <ul className="list-unstyled text-start mx-auto mb-4" style={{ maxWidth: 380 }}>
              <li className="mb-2">📝 <strong>25 câu</strong> trắc nghiệm</li>
              <li className="mb-2">⏱ Thời gian <strong>19 phút</strong> — hết giờ tự động nộp bài</li>
              <li className="mb-2">✅ Đạt từ <strong>21/25 câu</strong> trở lên</li>
              <li className="mb-2">⚠️ Sai <strong>câu điểm liệt</strong> là trượt ngay</li>
            </ul>
            <Alert variant="warning" className="text-start">
              Đồng hồ sẽ chạy ngay khi bấm bắt đầu. Không thoát hoặc tải lại trang trong lúc làm bài.
            </Alert>
            <div className="d-flex gap-2 justify-content-center">
              <Button variant="outline-secondary" onClick={() => navigate('/')} disabled={starting}>
                Quay lại
              </Button>
              <Button variant="danger" size="lg" onClick={handleStart} disabled={starting}>
                {starting ? (
                  <>
                    <Spinner animation="border" size="sm" className="me-2" />
                    Đang tạo đề...
                  </>
                ) : (
                  'Bắt đầu thi'
                )}
              </Button>
            </div>
          </Card.Body>
        </Card>
      </Container>
    );
  }

  const question = exam.questions[current];
  const answeredCount = Object.keys(answers).length;

  // Phong ho: de khong co cau hoi (du lieu hong) -> khong crash
  if (!question) {
    return (
      <Container className="py-5">
        <Alert variant="danger">
          Đề thi không có câu hỏi hợp lệ. Vui lòng bắt đầu lại.
        </Alert>
        <Button variant="primary" onClick={() => navigate('/')}>
          Về trang chủ
        </Button>
      </Container>
    );
  }

  return (
    <Container className="py-4">
      {error && <Alert variant="danger">{error}</Alert>}
      {resumed && (
        <Alert variant="info" className="py-2">
          Đã khôi phục bài thi đang làm dở của bạn. Thời gian vẫn tiếp tục đếm.
        </Alert>
      )}
      <Row>
        <Col lg={8}>
          <QuestionCard
            question={question}
            index={current}
            selectedIndex={answers[question._id] ?? null}
            onSelect={(optIdx) => setAnswers((prev) => ({ ...prev, [question._id]: optIdx }))}
            bookmarked={flagged.has(question._id)}
            onToggleBookmark={toggleFlag}
            bookmarkLabels={EXAM_FLAG_LABELS}
          />
          <div className="d-flex justify-content-between">
            <Button
              variant="outline-secondary"
              disabled={current === 0}
              onClick={() => setCurrent((c) => c - 1)}
            >
              ← Câu trước
            </Button>
            <Button
              variant="outline-secondary"
              disabled={current === exam.questions.length - 1}
              onClick={() => setCurrent((c) => c + 1)}
            >
              Câu sau →
            </Button>
          </div>
        </Col>

        <Col lg={4} className="mt-4 mt-lg-0">
          <Card className="shadow-sm sticky-top" style={{ top: 80 }}>
            <Card.Body>
              <div className="text-center mb-3">
                <h2 className={timeLeft <= 60 ? 'text-danger' : 'text-primary'}>
                  ⏱ {formatTime(timeLeft)}
                </h2>
                <Badge bg="secondary">
                  Đã trả lời {answeredCount}/{exam.questions.length}
                </Badge>
              </div>

              <div className="d-flex flex-wrap gap-2 justify-content-center mb-3">
                {exam.questions.map((q, idx) => (
                  <Button
                    key={q._id}
                    size="sm"
                    className="position-relative"
                    variant={
                      flagged.has(q._id)
                        ? 'warning'
                        : idx === current
                          ? 'primary'
                          : answers[q._id] !== undefined
                            ? 'success'
                            : 'outline-secondary'
                    }
                    style={{ width: 42 }}
                    onClick={() => setCurrent(idx)}
                  >
                    {idx + 1}
                  </Button>
                ))}
              </div>

              <Button
                variant="danger"
                className="w-100"
                onClick={() => setShowConfirm(true)}
                disabled={submitting}
              >
                {submitting ? 'Đang nộp bài...' : 'Nộp bài'}
              </Button>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      <Modal show={showConfirm} onHide={() => setShowConfirm(false)} centered>
        <Modal.Header closeButton>
          <Modal.Title>Xác nhận nộp bài</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          Bạn đã trả lời <strong>{answeredCount}/{exam.questions.length}</strong> câu.
          {answeredCount < exam.questions.length && ' Các câu chưa trả lời sẽ bị tính là sai.'}
          <br />
          Bạn có chắc chắn muốn nộp bài?
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowConfirm(false)}>
            Tiếp tục làm bài
          </Button>
          <Button variant="danger" onClick={handleSubmit} disabled={submitting}>
            Nộp bài
          </Button>
        </Modal.Footer>
      </Modal>
    </Container>
  );
}

export default ExamPage;
