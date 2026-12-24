import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import { COOKIE_NAME, cookieOptions } from '../middleware/auth.js';
import { publicUser } from '../utils/user.js';
import { asyncHandler } from '../utils/asyncHandler.js';

function setSession(res, userId) {
  const token = jwt.sign({}, process.env.JWT_SECRET, { subject: userId.toString(), expiresIn: '7d' });
  res.cookie(COOKIE_NAME, token, cookieOptions());
}

export const register = asyncHandler(async (req, res) => {
  const { name, email, password } = req.body;
  if (await User.exists({ email })) return res.status(409).json({ message: 'An account with this email already exists.' });
  const user = await User.create({ name, email, password: await bcrypt.hash(password, 12) });
  setSession(res, user.id);
  res.status(201).json({ user: publicUser(user) });
});

export const login = asyncHandler(async (req, res) => {
  const user = await User.findOne({ email: req.body.email }).select('+password');
  if (!user || !(await user.comparePassword(req.body.password))) {
    return res.status(401).json({ message: 'Email or password is incorrect.' });
  }
  setSession(res, user.id);
  res.json({ user: publicUser(user) });
});

export const logout = (req, res) => {
  res.clearCookie(COOKIE_NAME, { ...cookieOptions(), maxAge: undefined });
  res.status(204).end();
};

export const me = (req, res) => res.json({ user: publicUser(req.user) });
