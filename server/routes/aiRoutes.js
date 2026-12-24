import { Router } from 'express';
import { analyzeJob, interviewQuestions } from '../controllers/aiController.js';
import { aiAnalysisRules, interviewRules } from '../utils/validation.js';

const router = Router();
router.post('/analyze-job', aiAnalysisRules, analyzeJob);
router.post('/interview-questions', interviewRules, interviewQuestions);
export default router;
