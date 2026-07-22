import Question from '../models/Question.js';
import ExamAttempt from '../models/ExamAttempt.js';
import { EXAM_CONFIG, CATEGORIES } from '../utils/constants.js';

// An dap an dung khi gui de thi cho client
const toExamQuestion = (q) => ({
  _id: q._id,
  content: q.content,
  options: q.options,
  category: q.category,
});

// Tra ve du lieu de thi cho client (khong kem dap an dung)
const toExamPayload = (attempt) => ({
  attemptId: attempt._id,
  durationMinutes: attempt.durationMinutes,
  passScore: attempt.passScore,
  startedAt: attempt.startedAt,
  questions: attempt.answers.map((a) => a.question).filter(Boolean).map(toExamQuestion),
});

// Tim bai thi do dang CO THE khoi phuc (con du cau hoi).
// Neu cau hoi bi xoa (reseed / admin xoa) -> bai hong, khong the khoi phuc: xoa bo va bo qua.
const findResumableAttempt = async (userId) => {
  const attempt = await ExamAttempt.findOne({
    user: userId,
    status: 'in-progress',
  })
    .sort({ startedAt: -1 })
    .populate('answers.question');

  if (!attempt) return null;

  const resolved = attempt.answers.filter((a) => a.question);
  if (resolved.length === 0 || resolved.length !== attempt.answers.length) {
    await ExamAttempt.deleteOne({ _id: attempt._id }); // don bai hong
    return null;
  }
  return attempt;
};

// GET /api/exams/active - lay bai thi dang lam do dang (de khoi phuc khi reload)
export const getActiveExam = async (req, res, next) => {
  try {
    const attempt = await findResumableAttempt(req.user._id);
    res.json({ attempt: attempt ? toExamPayload(attempt) : null });
  } catch (error) {
    next(error);
  }
};

// POST /api/exams - tao de thi ngau nhien 25 cau (co it nhat 1 cau diem liet)
export const createExam = async (req, res, next) => {
  try {
    const { QUESTION_COUNT, CRITICAL_COUNT, DURATION_MINUTES, PASS_SCORE } = EXAM_CONFIG;

    // Neu dang co bai thi do dang con khoi phuc duoc -> tra lai bai do, khong tao moi
    const existing = await findResumableAttempt(req.user._id);
    if (existing) {
      return res.status(200).json(toExamPayload(existing));
    }

    const critical = await Question.aggregate([
      { $match: { isCritical: true } },
      { $sample: { size: CRITICAL_COUNT } },
    ]);

    const normal = await Question.aggregate([
      { $match: { _id: { $nin: critical.map((q) => q._id) } } },
      { $sample: { size: QUESTION_COUNT - critical.length } },
    ]);

    const questions = [...critical, ...normal].sort(() => Math.random() - 0.5);

    if (questions.length < QUESTION_COUNT) {
      return res.status(400).json({
        message: `Ngân hàng câu hỏi chưa đủ ${QUESTION_COUNT} câu (hiện có ${questions.length}). Hãy chạy seed dữ liệu.`,
      });
    }

    const attempt = await ExamAttempt.create({
      user: req.user._id,
      answers: questions.map((q) => ({ question: q._id })),
      total: QUESTION_COUNT,
      passScore: PASS_SCORE,
      durationMinutes: DURATION_MINUTES,
    });

    res.status(201).json({
      attemptId: attempt._id,
      durationMinutes: DURATION_MINUTES,
      passScore: PASS_SCORE,
      startedAt: attempt.startedAt,
      questions: questions.map(toExamQuestion),
    });
  } catch (error) {
    next(error);
  }
};

// POST /api/exams/:id/submit - nop bai va cham diem
export const submitExam = async (req, res, next) => {
  try {
    const { answers = [] } = req.body; // [{ questionId, selectedIndex }]

    const attempt = await ExamAttempt.findOne({
      _id: req.params.id,
      user: req.user._id,
    }).populate('answers.question');

    if (!attempt) {
      return res.status(404).json({ message: 'Không tìm thấy bài thi' });
    }
    if (attempt.status === 'submitted') {
      return res.status(400).json({ message: 'Bài thi đã được nộp trước đó' });
    }

    const answerMap = new Map(answers.map((a) => [String(a.questionId), a.selectedIndex]));

    let score = 0;
    let failedByCritical = false;

    attempt.answers.forEach((item) => {
      const selected = answerMap.get(String(item.question._id));
      item.selectedIndex = selected ?? null;
      item.isCorrect = selected !== null && selected !== undefined && selected === item.question.correctIndex;
      if (item.isCorrect) score += 1;
      if (!item.isCorrect && item.question.isCritical) failedByCritical = true;
    });

    attempt.score = score;
    attempt.passed = score >= attempt.passScore && !failedByCritical;
    attempt.failedByCritical = failedByCritical;
    attempt.status = 'submitted';
    attempt.submittedAt = new Date();
    await attempt.save();

    res.json({ attemptId: attempt._id, score, total: attempt.total, passed: attempt.passed, failedByCritical });
  } catch (error) {
    next(error);
  }
};

// GET /api/exams/history - lich su thi cua nguoi dung
export const getHistory = async (req, res, next) => {
  try {
    const attempts = await ExamAttempt.find({ user: req.user._id, status: 'submitted' })
      .sort({ submittedAt: -1 })
      .select('score total passed failedByCritical startedAt submittedAt');
    res.json({ attempts });
  } catch (error) {
    next(error);
  }
};

// GET /api/exams/stats - thong ke ket qua thi cua nguoi dung (tinh bang aggregation)
export const getStats = async (req, res, next) => {
  try {
    const userId = req.user._id;
    const match = { user: userId, status: 'submitted' };

    // 1) Thong ke tong quan: so lan thi, so lan dat, diem TB, diem cao nhat
    const [overall] = await ExamAttempt.aggregate([
      { $match: match },
      {
        $group: {
          _id: null,
          totalExams: { $sum: 1 },
          passedCount: { $sum: { $cond: ['$passed', 1, 0] } },
          avgScore: { $avg: '$score' },
          bestScore: { $max: '$score' },
          examTotal: { $max: '$total' },
        },
      },
    ]);

    // 2) Do chinh xac theo tung chu de: unwind cau tra loi -> lookup Question -> group theo category
    const byCategoryRaw = await ExamAttempt.aggregate([
      { $match: match },
      { $unwind: '$answers' },
      {
        $lookup: {
          from: 'questions',
          localField: 'answers.question',
          foreignField: '_id',
          as: 'q',
        },
      },
      { $unwind: '$q' },
      {
        $group: {
          _id: '$q.category',
          total: { $sum: 1 },
          correct: { $sum: { $cond: ['$answers.isCorrect', 1, 0] } },
        },
      },
      {
        $project: {
          _id: 0,
          category: '$_id',
          total: 1,
          correct: 1,
          wrong: { $subtract: ['$total', '$correct'] },
          accuracy: {
            $round: [{ $multiply: [{ $divide: ['$correct', '$total'] }, 100] }, 0],
          },
        },
      },
      { $sort: { accuracy: 1 } }, // chu de yeu nhat len dau
    ]);

    // Gan nhan tieng Viet cho tung chu de
    const labelMap = Object.fromEntries(CATEGORIES.map((c) => [c.key, c.label]));
    const byCategory = byCategoryRaw.map((c) => ({ ...c, label: labelMap[c.category] || c.category }));

    const totalExams = overall?.totalExams || 0;
    const passedCount = overall?.passedCount || 0;

    res.json({
      stats: {
        totalExams,
        passedCount,
        failedCount: totalExams - passedCount,
        passRate: totalExams ? Math.round((passedCount / totalExams) * 100) : 0,
        avgScore: overall ? Math.round(overall.avgScore * 10) / 10 : 0,
        bestScore: overall?.bestScore || 0,
        examTotal: overall?.examTotal || EXAM_CONFIG.QUESTION_COUNT,
        weakestCategory: byCategory[0]?.label || null,
        byCategory,
      },
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/exams/:id - chi tiet bai thi (xem lai dap an sau khi nop)
export const getExamById = async (req, res, next) => {
  try {
    const attempt = await ExamAttempt.findOne({
      _id: req.params.id,
      user: req.user._id,
    }).populate('answers.question');

    if (!attempt) {
      return res.status(404).json({ message: 'Không tìm thấy bài thi' });
    }
    if (attempt.status !== 'submitted') {
      return res.status(400).json({ message: 'Bài thi chưa được nộp, không thể xem đáp án' });
    }

    res.json({ attempt });
  } catch (error) {
    next(error);
  }
};
