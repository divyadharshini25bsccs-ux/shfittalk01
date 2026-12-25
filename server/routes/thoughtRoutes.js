import { Router } from 'express';
import {
  createThought,
  getThoughts,
  getThoughtById,
  updateThought,
  deleteThought,
  exportThoughts,
} from '../controllers/thoughtController.js';
import protect from '../middleware/auth.js';
import validate from '../middleware/validate.js';
import {
  createThoughtValidator,
  updateThoughtValidator,
  thoughtIdValidator,
} from '../validators/thoughtValidator.js';

const router = Router();

router.use(protect);

router.get('/export', exportThoughts);
router.post('/', createThoughtValidator, validate, createThought);
router.get('/', getThoughts);
router.get('/:id', thoughtIdValidator, validate, getThoughtById);
router.put('/:id', updateThoughtValidator, validate, updateThought);
router.delete('/:id', thoughtIdValidator, validate, deleteThought);

export default router;
