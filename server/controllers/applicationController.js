import Application from '../models/Application.js';
import { asyncHandler } from '../utils/asyncHandler.js';

function cleanPayload(body) {
  const allowed = ['companyName', 'jobTitle', 'description', 'jobType', 'location', 'applicationDate', 'deadline', 'interviewDate', 'status', 'jobUrl', 'notes'];
  return Object.fromEntries(allowed.filter((key) => Object.hasOwn(body, key)).map((key) => [key, body[key] === '' && ['deadline', 'interviewDate'].includes(key) ? null : body[key]]));
}

export const listApplications = asyncHandler(async (req, res) => {
  const filter = { userId: req.user.id };
  if (req.query.status) filter.status = req.query.status;
  if (req.query.search?.trim()) filter.companyName = { $regex: req.query.search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), $options: 'i' };
  const sort = req.query.sort === 'oldest' ? { applicationDate: 1 } : req.query.sort === 'company' ? { companyName: 1 } : { applicationDate: -1 };
  const applications = await Application.find(filter).sort(sort).lean();
  res.json({ applications });
});

export const getApplication = asyncHandler(async (req, res) => {
  const application = await Application.findOne({ _id: req.params.id, userId: req.user.id });
  if (!application) return res.status(404).json({ message: 'Application not found.' });
  res.json({ application });
});

export const createApplication = asyncHandler(async (req, res) => {
  const application = await Application.create({ ...cleanPayload(req.body), userId: req.user.id });
  res.status(201).json({ application });
});

export const updateApplication = asyncHandler(async (req, res) => {
  const application = await Application.findOneAndUpdate(
    { _id: req.params.id, userId: req.user.id },
    { $set: cleanPayload(req.body) },
    { returnDocument: 'after', runValidators: true }
  );
  if (!application) return res.status(404).json({ message: 'Application not found.' });
  res.json({ application });
});

export const deleteApplication = asyncHandler(async (req, res) => {
  const application = await Application.findOneAndDelete({ _id: req.params.id, userId: req.user.id });
  if (!application) return res.status(404).json({ message: 'Application not found.' });
  res.status(204).end();
});
