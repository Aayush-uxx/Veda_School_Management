import express from 'express';
import {
  assignTeacher,
  getAllTimetable,
  getTimetableByGrade,
  getTimetableByTeacher,
  deleteTimetableEntry,
} from '../controllers/timetableController.js';
import { protect, adminOnly } from '../middleware/auth.js';

const router = express.Router();

router.use(protect);
router.post('/', adminOnly, assignTeacher);
router.get('/', getAllTimetable); // Allow teachers to see the whole school schedule
router.delete('/:id', adminOnly, deleteTimetableEntry);
router.get('/grade/:grade/section/:section', getTimetableByGrade);
router.get('/teacher/:teacher_id', getTimetableByTeacher);

export default router;