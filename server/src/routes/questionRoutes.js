import { Router } from 'express';
import {
  getCategories,
  getQuestions,
  getQuestionById,
  createQuestion,
  updateQuestion,
  deleteQuestion,
} from '../controllers/questionController.js';
import { getBookmarks, addBookmark, removeBookmark } from '../controllers/bookmarkController.js';
import { protect, adminOnly } from '../middlewares/auth.js';

const router = Router();

router.get('/categories', getCategories);
router.get('/bookmarks', protect, getBookmarks); // phai dat truoc '/:id'
router.get('/', getQuestions);
router.get('/:id', getQuestionById);

router.post('/:id/bookmark', protect, addBookmark);
router.delete('/:id/bookmark', protect, removeBookmark);

router.post('/', protect, adminOnly, createQuestion);
router.put('/:id', protect, adminOnly, updateQuestion);
router.delete('/:id', protect, adminOnly, deleteQuestion);

export default router;
