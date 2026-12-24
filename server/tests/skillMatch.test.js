import test from 'node:test';
import assert from 'node:assert/strict';
import { calculateSkillMatch } from '../services/skillMatch.js';

test('matches skills case-insensitively and reports missing skills', () => {
  assert.deepEqual(calculateSkillMatch(['React', 'Node.js', 'MongoDB'], ['react', 'Python']), {
    matchingSkills: ['React'],
    missingSkills: ['Node.js', 'MongoDB'],
    matchPercentage: 33
  });
});

test('returns zero for an empty requirements list', () => {
  assert.deepEqual(calculateSkillMatch([], ['JavaScript']), {
    matchingSkills: [],
    missingSkills: [],
    matchPercentage: 0
  });
});
