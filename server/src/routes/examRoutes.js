import { Router } from 'express';
import { createExam, submitExam, getHistory, getExamById, getActiveExam, getStats } from '../controllers/examController.js';
import { protect } from '../middlewares/auth.js';

const router = Router();

router.use(protect); // tat ca route thi deu yeu cau dang nhap

router.post('/', createExam);
router.get('/active', getActiveExam);
router.get('/history', getHistory);
router.get('/stats', getStats);
router.get('/:id', getExamById);
router.post('/:id/submit', submitExam);

export default router;
