import { Router } from 'express';
import { login, logout, me, register } from '../controllers/authController.js';
import { requireAuth } from '../middleware/auth.js';
import { loginRules, registrationRules } from '../utils/validation.js';

const router = Router();
router.post('/register', registrationRules, register);
router.post('/login', loginRules, login);
router.post('/logout', logout);
router.get('/me', requireAuth, me);
export default router;
