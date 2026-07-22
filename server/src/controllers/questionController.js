import Question from '../models/Question.js';
import { CATEGORIES } from '../utils/constants.js';

// GET /api/questions/categories - danh sach chu de + so cau hoi
export const getCategories = async (req, res, next) => {
  try {
    const counts = await Question.aggregate([
      { $group: { _id: '$category', count: { $sum: 1 } } },
    ]);
    const countMap = Object.fromEntries(counts.map((c) => [c._id, c.count]));
    const categories = CATEGORIES.map((c) => ({
      ...c,
      questionCount: countMap[c.key] || 0,
    }));
    res.json({ categories });
  } catch (error) {
    next(error);
  }
};

// GET /api/questions?category=&search=&page=&limit=
// Dung cho ca che do on tap (co dap an) va trang quan tri
export const getQuestions = async (req, res, next) => {
  try {
    const { category, search } = req.query;
    const page = Math.max(parseInt(req.query.page) || 1, 1);
    const limit = Math.min(Math.max(parseInt(req.query.limit) || 20, 1), 100);

    const filter = {};
    if (category) filter.category = category;
    if (search) filter.content = { $regex: search, $options: 'i' };

    const [questions, total] = await Promise.all([
      Question.find(filter)
        .sort({ createdAt: 1 })
        .skip((page - 1) * limit)
        .limit(limit),
      Question.countDocuments(filter),
    ]);

    res.json({
      questions,
      pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/questions/:id
export const getQuestionById = async (req, res, next) => {
  try {
    const question = await Question.findById(req.params.id);
    if (!question) {
      return res.status(404).json({ message: 'Không tìm thấy câu hỏi' });
    }
    res.json({ question });
  } catch (error) {
    next(error);
  }
};

// POST /api/questions (admin)
export const createQuestion = async (req, res, next) => {
  try {
    const { content, options, correctIndex, explanation, category, isCritical } = req.body;
    const question = await Question.create({
      content,
      options,
      correctIndex,
      explanation,
      category,
      isCritical,
    });
    res.status(201).json({ question });
  } catch (error) {
    next(error);
  }
};

// PUT /api/questions/:id (admin)
export const updateQuestion = async (req, res, next) => {
  try {
    const question = await Question.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!question) {
      return res.status(404).json({ message: 'Không tìm thấy câu hỏi' });
    }
    res.json({ question });
  } catch (error) {
    next(error);
  }
};

// DELETE /api/questions/:id (admin)
export const deleteQuestion = async (req, res, next) => {
  try {
    const question = await Question.findByIdAndDelete(req.params.id);
    if (!question) {
      return res.status(404).json({ message: 'Không tìm thấy câu hỏi' });
    }
    res.json({ message: 'Đã xóa câu hỏi' });
  } catch (error) {
    next(error);
  }
};
