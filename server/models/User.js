import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, minlength: 2, maxlength: 80 },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true, maxlength: 254 },
  password: { type: String, required: true, select: false, minlength: 8 },
  phone: { type: String, trim: true, maxlength: 30, default: '' },
  education: { type: String, trim: true, maxlength: 120, default: '' },
  college: { type: String, trim: true, maxlength: 160, default: '' },
  graduationYear: { type: Number, min: 1950, max: 2100, default: null },
  skills: { type: [String], default: [] },
  preferredRoles: { type: [String], default: [] },
  careerInterests: { type: [String], default: [] }
}, { timestamps: true });

userSchema.methods.comparePassword = function comparePassword(password) {
  return bcrypt.compare(password, this.password);
};

export default mongoose.model('User', userSchema);
