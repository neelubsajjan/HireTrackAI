import { Router } from 'express';
import { getProfile, updateProfile } from '../controllers/profileController.js';
import { profileRules } from '../utils/validation.js';

const router = Router();
router.get('/', getProfile);
router.put('/', profileRules, updateProfile);
export default router;
