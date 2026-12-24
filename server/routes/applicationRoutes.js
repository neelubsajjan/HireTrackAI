import { Router } from 'express';
import { createApplication, deleteApplication, getApplication, listApplications, updateApplication } from '../controllers/applicationController.js';
import { applicationQueryRules, applicationRules, idParam } from '../utils/validation.js';

const router = Router();
router.get('/', applicationQueryRules, listApplications);
router.post('/', applicationRules, createApplication);
router.get('/:id', idParam, getApplication);
router.put('/:id', idParam, applicationRules, updateApplication);
router.delete('/:id', idParam, deleteApplication);
export default router;
