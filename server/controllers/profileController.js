import User from '../models/User.js';
import { publicUser } from '../utils/user.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const FIELDS = ['name', 'phone', 'education', 'college', 'graduationYear', 'skills', 'preferredRoles', 'careerInterests'];

export const getProfile = (req, res) => res.json({ user: publicUser(req.user) });

export const updateProfile = asyncHandler(async (req, res) => {
  const updates = Object.fromEntries(FIELDS.filter((field) => Object.hasOwn(req.body, field)).map((field) => [
    field,
    Array.isArray(req.body[field]) ? req.body[field].map((item) => item.trim()).filter(Boolean) : req.body[field]
  ]));
  const user = await User.findByIdAndUpdate(req.user.id, { $set: updates }, { returnDocument: 'after', runValidators: true });
  res.json({ user: publicUser(user) });
});
