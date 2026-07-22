# 🏍️ Ôn Luyện Thi Bằng Lái Xe Máy A1 — SDN302

Ứng dụng full-stack ôn luyện thi giấy phép lái xe hạng A1: ôn tập theo chủ đề, thi thử theo chuẩn đề thật (25 câu / 19 phút / đạt 21 câu / không sai câu điểm liệt), xem lại đáp án và lịch sử thi.

## Công nghệ

| Phần | Công nghệ |
|---|---|
| Backend | Node.js, Express, Mongoose (MongoDB), JWT, bcryptjs |
| Frontend | React 18, Vite, React Bootstrap, React Router, Axios |

## Cấu trúc thư mục

```
project/
├── server/                      # Backend API
│   ├── server.js                # Entry point
│   └── src/
│       ├── app.js               # Cấu hình Express app
│       ├── config/db.js         # Kết nối MongoDB
│       ├── models/              # User, Question, ExamAttempt
│       ├── controllers/         # auth, question, exam
│       ├── routes/              # Định nghĩa endpoint
│       ├── middlewares/         # protect (JWT), adminOnly, errorHandler
│       ├── utils/constants.js   # Cấu hình đề thi, danh sách chủ đề
│       └── seed/seed.js         # Seed 30 câu hỏi mẫu + tài khoản admin
└── client/                      # Frontend React
    └── src/
        ├── api/                 # axiosClient + các API module
        ├── context/AuthContext  # Quản lý đăng nhập (JWT + localStorage)
        ├── components/          # AppNavbar, ProtectedRoute, QuestionCard
        └── pages/               # Home, Login, Register, Practice, Exam,
                                 # Result, History, admin/QuestionAdmin
```

## Chạy dự án

Yêu cầu: Node.js ≥ 18, MongoDB đang chạy tại `mongodb://127.0.0.1:27017`.

```bash
# 1. Backend
cd server
copy .env.example .env        # (Windows) hoặc: cp .env.example .env
npm install
npm run seed                  # nạp 30 câu hỏi mẫu + tài khoản admin
npm run dev                   # http://localhost:5000

# 2. Frontend (terminal khác)
cd client
npm install
npm run dev                   # http://localhost:5173
```

Tài khoản admin sau khi seed: `admin@fpt.edu.vn` / `123456`

## Mô hình dữ liệu (Mongoose)

### User
| Field | Type | Ghi chú |
|---|---|---|
| username | String | bắt buộc, ≥ 3 ký tự |
| email | String | bắt buộc, unique |
| password | String | băm bằng bcrypt, `select: false` |
| role | String | `user` \| `admin` |

### Question
| Field | Type | Ghi chú |
|---|---|---|
| content | String | nội dung câu hỏi |
| options | [String] | 2–4 đáp án |
| correctIndex | Number | vị trí đáp án đúng (0-based) |
| explanation | String | giải thích đáp án |
| category | String enum | `khai-niem-quy-tac` \| `van-hoa-dao-duc` \| `ky-thuat-lai-xe` \| `bien-bao` \| `sa-hinh` |
| isCritical | Boolean | câu điểm liệt — sai là trượt |

### ExamAttempt
| Field | Type | Ghi chú |
|---|---|---|
| user | ObjectId → User | người thi |
| answers | [{ question → Question, selectedIndex, isCorrect }] | bài làm |
| status | String | `in-progress` \| `submitted` |
| score / total / passScore | Number | 25 câu, đạt ≥ 21 |
| passed | Boolean | kết quả |
| failedByCritical | Boolean | trượt do sai câu điểm liệt |
| durationMinutes | Number | 19 phút |
| startedAt / submittedAt | Date | |

## Thiết kế API

Base URL: `http://localhost:5000/api` — Xác thực: header `Authorization: Bearer <token>`

### Auth — `/api/auth`
| Method | Endpoint | Quyền | Mô tả | Body |
|---|---|---|---|---|
| POST | `/register` | Public | Đăng ký, trả về `{ token, user }` | `{ username, email, password }` |
| POST | `/login` | Public | Đăng nhập, trả về `{ token, user }` | `{ email, password }` |
| GET | `/me` | User | Thông tin người dùng hiện tại | — |

### Questions — `/api/questions`
| Method | Endpoint | Quyền | Mô tả |
|---|---|---|---|
| GET | `/categories` | Public | Danh sách chủ đề + số câu hỏi mỗi chủ đề |
| GET | `/?category=&search=&page=&limit=` | Public | Danh sách câu hỏi (lọc, tìm kiếm, phân trang) — dùng cho ôn tập |
| GET | `/:id` | Public | Chi tiết 1 câu hỏi |
| POST | `/` | Admin | Tạo câu hỏi mới |
| PUT | `/:id` | Admin | Cập nhật câu hỏi |
| DELETE | `/:id` | Admin | Xóa câu hỏi |

### Exams — `/api/exams` (yêu cầu đăng nhập)
| Method | Endpoint | Mô tả |
|---|---|---|
| POST | `/` | Sinh đề thi ngẫu nhiên 25 câu (đảm bảo có câu điểm liệt), **không** trả về đáp án đúng |
| POST | `/:id/submit` | Nộp bài `{ answers: [{ questionId, selectedIndex }] }` → chấm điểm, trả `{ score, passed, failedByCritical }` |
| GET | `/history` | Lịch sử các bài thi đã nộp của người dùng |
| GET | `/:id` | Chi tiết bài thi đã nộp (kèm đáp án đúng + giải thích để xem lại) |

### Quy tắc chấm điểm
- Đúng ≥ 21/25 câu **và** không sai câu điểm liệt → **ĐẠT**
- Sai câu điểm liệt → **TRƯỢT** bất kể tổng điểm
- Câu không trả lời tính là sai
- Hết 19 phút frontend tự động nộp bài

## Tính năng chính

- ✅ Đăng ký / đăng nhập (JWT, mật khẩu băm bcrypt)
- ✅ Ôn tập theo chủ đề — chọn đáp án là hiện ngay đúng/sai + giải thích
- ✅ Thi thử chuẩn cấu trúc đề A1: đếm ngược 19 phút, lưới điều hướng câu hỏi, tự nộp khi hết giờ
- ✅ Chấm điểm server-side (đáp án đúng không bao giờ gửi xuống client khi đang thi)
- ✅ Xem lại bài làm với đáp án + giải thích
- ✅ Lịch sử thi
- ✅ Trang admin CRUD câu hỏi (lọc theo chủ đề, phân trang)

# project-sdn
