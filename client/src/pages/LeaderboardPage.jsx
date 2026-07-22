import { useEffect, useState } from 'react';
import { Container, Table, Badge, Spinner, Alert } from 'react-bootstrap';
import { useAuth } from '../context/AuthContext.jsx';
import examApi from '../api/examApi.js';

const medal = (rank) => (rank === 1 ? '🥇' : rank === 2 ? '🥈' : rank === 3 ? '🥉' : rank);

// Bang xep hang cong khai: top 10 diem cao nhat
function LeaderboardPage() {
  const { user } = useAuth();
  const [rows, setRows] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    examApi
      .getLeaderboard()
      .then((data) => setRows(data.leaderboard))
      .catch((err) => setError(err.message));
  }, []);

  if (error) {
    return (
      <Container className="py-5">
        <Alert variant="danger">{error}</Alert>
      </Container>
    );
  }

  if (!rows) {
    return (
      <Container className="text-center py-5">
        <Spinner animation="border" />
      </Container>
    );
  }

  return (
    <Container className="py-4">
      <h3 className="mb-1">🏆 Bảng xếp hạng</h3>
      <p className="text-muted">Top 10 người có điểm thi cao nhất (chỉ tính bài đạt).</p>

      {rows.length === 0 ? (
        <Alert variant="info">Chưa có ai đạt bài thi nào. Hãy là người đầu tiên!</Alert>
      ) : (
        <Table striped hover responsive className="align-middle">
          <thead>
            <tr>
              <th className="text-center" style={{ width: 80 }}>
                Hạng
              </th>
              <th>Người dùng</th>
              <th className="text-center">Điểm</th>
              <th>Thời gian đạt</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r, idx) => {
              const isMe = user && r.username === user.username;
              return (
                <tr key={idx} className={isMe ? 'table-primary' : ''}>
                  <td className="text-center fs-5">{medal(idx + 1)}</td>
                  <td className="fw-semibold">
                    {r.username}
                    {isMe && (
                      <Badge bg="primary" className="ms-2">
                        Bạn
                      </Badge>
                    )}
                  </td>
                  <td className="text-center">
                    <strong>
                      {r.score}/{r.total}
                    </strong>
                  </td>
                  <td>{new Date(r.submittedAt).toLocaleString('vi-VN')}</td>
                </tr>
              );
            })}
          </tbody>
        </Table>
      )}
    </Container>
  );
}

export default LeaderboardPage;
