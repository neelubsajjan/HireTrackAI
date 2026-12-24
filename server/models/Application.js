import mongoose from 'mongoose';

export const APPLICATION_STATUSES = ['Applied', 'Assessment', 'Interview', 'Offered', 'Rejected'];
export const JOB_TYPES = ['Full-time', 'Part-time', 'Internship', 'Contract', 'Remote'];

const applicationSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  companyName: { type: String, required: true, trim: true, maxlength: 120 },
  jobTitle: { type: String, required: true, trim: true, maxlength: 120 },
  description: { type: String, trim: true, maxlength: 12000, default: '' },
  jobType: { type: String, enum: JOB_TYPES, default: 'Full-time' },
  location: { type: String, trim: true, maxlength: 160, default: '' },
  applicationDate: { type: Date, required: true, default: Date.now },
  deadline: { type: Date, default: null },
  interviewDate: { type: Date, default: null },
  status: { type: String, enum: APPLICATION_STATUSES, default: 'Applied' },
  jobUrl: { type: String, trim: true, maxlength: 2048, default: '' },
  notes: { type: String, trim: true, maxlength: 5000, default: '' }
}, { timestamps: true });

applicationSchema.index({ userId: 1, applicationDate: -1 });
applicationSchema.index({ userId: 1, status: 1 });

export default mongoose.model('Application', applicationSchema);
