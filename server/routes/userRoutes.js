import { Router } from 'express';
import {
  getProfile,
  updateProfile,
  changePassword,
  deleteAccount,
} from '../controllers/userController.js';
import protect from '../middleware/auth.js';
import validate from '../middleware/validate.js';
import {
  updateProfileValidator,
  changePasswordValidator,
  deleteAccountValidator,
} from '../validators/userValidator.js';

const router = Router();

router.use(protect);

router.get('/profile', getProfile);
router.put('/profile', updateProfileValidator, validate, updateProfile);
router.put('/change-password', changePasswordValidator, validate, changePassword);
router.delete('/account', deleteAccountValidator, validate, deleteAccount);

export default router;
