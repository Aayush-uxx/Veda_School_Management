import express from 'express';
import {
  applyLeave,
  getAllLeaves,
  getMyLeaves,
  getPendingLeaves,
  approveLeave,
  rejectLeave,
  assignSubstitute,
} from '../controllers/leaveController.js';
import { protect, adminOnly, teacherOnly } from '../middleware/auth.js';

const router = express.Router();

router.use(protect);

router.post('/', protect, teacherOnly, applyLeave);
router.get('/my-leaves', protect, teacherOnly, getMyLeaves);
router.get('/', protect, adminOnly, getAllLeaves);
router.get('/pending', protect, adminOnly, getPendingLeaves);
router.put('/:id/approve', protect, adminOnly, approveLeave);
router.put('/:id/reject', protect, adminOnly, rejectLeave);
router.put('/:id/substitute', protect, adminOnly, assignSubstitute);

export default router;