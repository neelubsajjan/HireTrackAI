import { analyzeJobDescription, generateInterviewQuestions } from '../services/geminiService.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const analyzeJob = asyncHandler(async (req, res) => {
  const result = await analyzeJobDescription(req.body.jobDescription, req.body.skills || req.user.skills || []);
  res.json({ analysis: result });
});

export const interviewQuestions = asyncHandler(async (req, res) => {
  const questions = await generateInterviewQuestions(req.body);
  res.json(questions);
});
