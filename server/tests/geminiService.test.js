import test from 'node:test';
import assert from 'node:assert/strict';
import { normalizeInterviewQuestions } from '../services/geminiService.js';

test('normalizes valid interview questions and removes malformed items', () => {
  assert.deepEqual(normalizeInterviewQuestions({ questions: [
    { question: '  How would you test it? ', topic: ' Testing ', answerPoints: [' Use cases ', '', null] },
    null,
    { question: '' }
  ] }), {
    questions: [{ question: 'How would you test it?', topic: 'Testing', answerPoints: ['Use cases'] }]
  });
});

test('rejects unusable Gemini interview responses with a provider error', () => {
  assert.throws(() => normalizeInterviewQuestions({ questions: [null, { question: '' }] }), {
    message: 'The AI returned an incomplete set of questions. Please try again.',
    status: 502
  });
});
