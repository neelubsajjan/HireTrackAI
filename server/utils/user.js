export function publicUser(user) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    phone: user.phone,
    education: user.education,
    college: user.college,
    graduationYear: user.graduationYear,
    skills: user.skills,
    preferredRoles: user.preferredRoles,
    careerInterests: user.careerInterests
  };
}
