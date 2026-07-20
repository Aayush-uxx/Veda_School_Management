import express from 'express';
import {
  getAllTeachers,
  getTeacherById,
  createTeacher,
  updateTeacher,
  deleteTeacher,
} from '../controllers/teacherController.js';
import { protect, adminOnly } from '../middleware/auth.js';

const router = express.Router();
router.use(protect);

// Any logged in teacher/admin can read the teacher list (needed so a
// teacher's own dashboard can resolve subject/grade -> teacher name).
router.get('/', getAllTeachers);
router.get('/:id', getTeacherById);

// Only admins can create/modify/remove teachers.
router.post('/', adminOnly, createTeacher);
router.put('/:id', adminOnly, updateTeacher);
router.delete('/:id', adminOnly, deleteTeacher);

export default router;