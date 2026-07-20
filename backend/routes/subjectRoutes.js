import express from 'express';
import {
  getAllSubjects,
  createSubject,
  deleteSubject,
} from '../controllers/subjectController.js';
import { protect, adminOnly } from '../middleware/auth.js';

const router = express.Router();

// Subject list is readable by anyone (including the unauthenticated
// teacher registration page, and any logged in teacher) so it must not
// require a token or admin role. Only creating/removing subjects is
// restricted to admins.
router.get('/', getAllSubjects);
router.post('/', protect, adminOnly, createSubject);
router.delete('/:id', protect, adminOnly, deleteSubject);

export default router;
