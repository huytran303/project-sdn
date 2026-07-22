import Bookmark from '../models/Bookmark.js';
import Question from '../models/Question.js';

// GET /api/questions/bookmarks - danh sach cau hoi da luu cua nguoi dung
export const getBookmarks = async (req, res, next) => {
  try {
    const bookmarks = await Bookmark.find({ user: req.user._id })
      .sort({ createdAt: -1 })
      .populate('question');

    // Loc bo bookmark tro toi cau hoi da bi xoa
    const questions = bookmarks.map((b) => b.question).filter(Boolean);
    res.json({ questions });
  } catch (error) {
    next(error);
  }
};

// POST /api/questions/:id/bookmark - danh dau 1 cau hoi
export const addBookmark = async (req, res, next) => {
  try {
    const question = await Question.findById(req.params.id);
    if (!question) {
      return res.status(404).json({ message: 'Không tìm thấy câu hỏi' });
    }

    // upsert: neu da luu roi thi khong tao trung, van tra ve thanh cong
    await Bookmark.updateOne(
      { user: req.user._id, question: question._id },
      { $setOnInsert: { user: req.user._id, question: question._id } },
      { upsert: true }
    );

    res.status(201).json({ message: 'Đã lưu câu hỏi', questionId: question._id });
  } catch (error) {
    next(error);
  }
};

// DELETE /api/questions/:id/bookmark - bo danh dau
export const removeBookmark = async (req, res, next) => {
  try {
    await Bookmark.deleteOne({ user: req.user._id, question: req.params.id });
    res.json({ message: 'Đã bỏ lưu câu hỏi', questionId: req.params.id });
  } catch (error) {
    next(error);
  }
};
