export function calculateSkillMatch(requiredSkills, userSkills) {
  const normalize = (value) => value.toLocaleLowerCase().trim();
  const available = new Set(userSkills.map(normalize));
  const matchingSkills = requiredSkills.filter((skill) => available.has(normalize(skill)));
  const missingSkills = requiredSkills.filter((skill) => !available.has(normalize(skill)));
  return {
    matchingSkills,
    missingSkills,
    matchPercentage: requiredSkills.length ? Math.round((matchingSkills.length / requiredSkills.length) * 100) : 0
  };
}
