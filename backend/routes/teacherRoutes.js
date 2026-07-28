import express from 'express';
import {
  getAllTeachers,
  getTeacherById,
  updateTeacher,
  updateProfile,
  deleteTeacher,
} from '../controllers/teacherController.js';
import { protect, adminOnly } from '../middleware/auth.js';

const router = express.Router();
router.use(protect);

router.put('/me', updateProfile);

router.get('/', getAllTeachers);
router.get('/:id', getTeacherById);

router.put('/:id', adminOnly, updateTeacher);
router.delete('/:id', adminOnly, deleteTeacher);

export default router;