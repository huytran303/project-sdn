import { useCallback, useEffect, useState } from 'react';
import {
  Container, Table, Button, Modal, Form, Badge, Spinner, Alert, Row, Col,
} from 'react-bootstrap';
import questionApi from '../../api/questionApi.js';
import PaginationBar from '../../components/PaginationBar.jsx';

const EMPTY_FORM = {
  content: '',
  options: ['', '', '', ''],
  correctIndex: 0,
  explanation: '',
  category: 'khai-niem-quy-tac',
  isCritical: false,
};

function QuestionAdminPage() {
  const [categories, setCategories] = useState([]);
  const [questions, setQuestions] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [page, setPage] = useState(1);
  const [filterCategory, setFilterCategory] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Modal them/sua
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null); // null = them moi
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [modalError, setModalError] = useState('');

  const loadQuestions = useCallback(() => {
    setLoading(true);
    questionApi
      .getAll({ category: filterCategory || undefined, page, limit: 10 })
      .then((data) => {
        setQuestions(data.questions);
        setPagination(data.pagination);
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [filterCategory, page]);

  useEffect(() => {
    questionApi.getCategories().then((data) => setCategories(data.categories)).catch(() => {});
  }, []);

  useEffect(() => {
    loadQuestions();
  }, [loadQuestions]);

  const openCreate = () => {
    setEditing(null);
    setForm(EMPTY_FORM);
    setModalError('');
    setShowModal(true);
  };

  const openEdit = (q) => {
    setEditing(q);
    setForm({
      content: q.content,
      options: [...q.options, '', '', ''].slice(0, 4),
      correctIndex: q.correctIndex,
      explanation: q.explanation || '',
      category: q.category,
      isCritical: q.isCritical,
    });
    setModalError('');
    setShowModal(true);
  };

  const handleSave = async () => {
    setModalError('');
    const options = form.options.map((o) => o.trim()).filter(Boolean);
    if (options.length < 2) {
      setModalError('Cần ít nhất 2 đáp án');
      return;
    }
    if (form.correctIndex >= options.length) {
      setModalError('Đáp án đúng không hợp lệ');
      return;
    }
    setSaving(true);
    try {
      const payload = { ...form, options };
      if (editing) {
        await questionApi.update(editing._id, payload);
      } else {
        await questionApi.create(payload);
      }
      setShowModal(false);
      loadQuestions();
    } catch (err) {
      setModalError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (q) => {
    if (!window.confirm(`Xóa câu hỏi: "${q.content.slice(0, 60)}..."?`)) return;
    try {
      await questionApi.remove(q._id);
      loadQuestions();
    } catch (err) {
      setError(err.message);
    }
  };

  const categoryLabel = (key) => categories.find((c) => c.key === key)?.label || key;

  return (
    <Container className="py-4">
      <Row className="align-items-center mb-4">
        <Col>
          <h3 className="mb-0">⚙️ Quản lý câu hỏi</h3>
        </Col>
        <Col xs="auto">
          <Form.Select
            value={filterCategory}
            onChange={(e) => {
              setFilterCategory(e.target.value);
              setPage(1);
            }}
            style={{ width: 280 }}
          >
            <option value="">Tất cả chủ đề</option>
            {categories.map((c) => (
              <option key={c.key} value={c.key}>{c.label}</option>
            ))}
          </Form.Select>
        </Col>
        <Col xs="auto">
          <Button onClick={openCreate}>+ Thêm câu hỏi</Button>
        </Col>
      </Row>

      {error && <Alert variant="danger" dismissible onClose={() => setError('')}>{error}</Alert>}

      {loading ? (
        <div className="text-center py-5"><Spinner animation="border" /></div>
      ) : (
        <>
          <Table striped hover responsive className="align-middle">
            <thead>
              <tr>
                <th style={{ width: '45%' }}>Nội dung</th>
                <th>Chủ đề</th>
                <th className="text-center">Điểm liệt</th>
                <th className="text-center">Đáp án đúng</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {questions.map((q) => (
                <tr key={q._id}>
                  <td>{q.content}</td>
                  <td><Badge bg="info" text="dark">{categoryLabel(q.category)}</Badge></td>
                  <td className="text-center">{q.isCritical && <Badge bg="danger">Liệt</Badge>}</td>
                  <td className="text-center">{q.correctIndex + 1}</td>
                  <td className="text-end">
                    <Button size="sm" variant="outline-primary" className="me-2" onClick={() => openEdit(q)}>
                      Sửa
                    </Button>
                    <Button size="sm" variant="outline-danger" onClick={() => handleDelete(q)}>
                      Xóa
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </Table>

          <PaginationBar
            page={page}
            totalPages={pagination?.totalPages || 1}
            onChange={setPage}
          />
        </>
      )}

      <Modal show={showModal} onHide={() => setShowModal(false)} size="lg" centered>
        <Modal.Header closeButton>
          <Modal.Title>{editing ? 'Sửa câu hỏi' : 'Thêm câu hỏi mới'}</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {modalError && <Alert variant="danger">{modalError}</Alert>}
          <Form>
            <Form.Group className="mb-3">
              <Form.Label>Nội dung câu hỏi</Form.Label>
              <Form.Control
                as="textarea"
                rows={2}
                value={form.content}
                onChange={(e) => setForm({ ...form, content: e.target.value })}
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Chủ đề</Form.Label>
              <Form.Select
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
              >
                {categories.map((c) => (
                  <option key={c.key} value={c.key}>{c.label}</option>
                ))}
              </Form.Select>
            </Form.Group>

            <Form.Label>Các đáp án (chọn radio để đánh dấu đáp án đúng)</Form.Label>
            {form.options.map((opt, idx) => (
              <div key={idx} className="d-flex align-items-center gap-2 mb-2">
                <Form.Check
                  type="radio"
                  name="correctIndex"
                  checked={form.correctIndex === idx}
                  onChange={() => setForm({ ...form, correctIndex: idx })}
                />
                <Form.Control
                  value={opt}
                  placeholder={`Đáp án ${idx + 1}${idx >= 2 ? ' (tùy chọn)' : ''}`}
                  onChange={(e) => {
                    const options = [...form.options];
                    options[idx] = e.target.value;
                    setForm({ ...form, options });
                  }}
                />
              </div>
            ))}

            <Form.Group className="mb-3 mt-3">
              <Form.Label>Giải thích (tùy chọn)</Form.Label>
              <Form.Control
                as="textarea"
                rows={2}
                value={form.explanation}
                onChange={(e) => setForm({ ...form, explanation: e.target.value })}
              />
            </Form.Group>

            <Form.Check
              type="switch"
              id="critical-switch"
              label="Câu điểm liệt (trả lời sai là trượt)"
              checked={form.isCritical}
              onChange={(e) => setForm({ ...form, isCritical: e.target.checked })}
            />
          </Form>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowModal(false)}>Hủy</Button>
          <Button onClick={handleSave} disabled={saving}>
            {saving ? 'Đang lưu...' : 'Lưu'}
          </Button>
        </Modal.Footer>
      </Modal>
    </Container>
  );
}

export default QuestionAdminPage;
