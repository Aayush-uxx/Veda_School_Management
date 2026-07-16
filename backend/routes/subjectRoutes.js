import express from 'express';
import {
  getAllSubjects,
  createSubject,
  deleteSubject,
} from '../controllers/subjectController.js';
import { protect, adminOnly } from '../middleware/auth.js';

const router = express.Router();

router.use(protect);
router.use(adminOnly);

router.get('/', getAllSubjects);
router.post('/', createSubject);
router.delete('/:id', deleteSubject);

export default router;
