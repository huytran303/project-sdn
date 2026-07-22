import { Router } from 'express';
import { createExam, submitExam, getHistory, getExamById, getActiveExam, getLeaderboard } from '../controllers/examController.js';
import { protect } from '../middlewares/auth.js';

const router = Router();

router.get('/leaderboard', getLeaderboard); // cong khai - dat truoc protect

router.use(protect); // cac route con lai deu yeu cau dang nhap

router.post('/', createExam);
router.get('/active', getActiveExam);
router.get('/history', getHistory);
router.get('/:id', getExamById);
router.post('/:id/submit', submitExam);

export default router;
