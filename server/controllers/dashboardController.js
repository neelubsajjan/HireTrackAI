import Application from '../models/Application.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { APPLICATION_STATUSES } from '../models/Application.js';

export const getDashboardStats = asyncHandler(async (req, res) => {
  const userId = req.user.id;
  const now = new Date();
  const monthStart = new Date(now.getFullYear(), now.getMonth() - 5, 1);
  const [counts, monthly, recentApplications, upcomingInterviews] = await Promise.all([
    Application.aggregate([
      { $match: { userId: req.user._id } },
      { $group: { _id: '$status', count: { $sum: 1 } } }
    ]),
    Application.aggregate([
      { $match: { userId: req.user._id, applicationDate: { $gte: monthStart } } },
      { $group: { _id: { year: { $year: '$applicationDate' }, month: { $month: '$applicationDate' } }, count: { $sum: 1 } } }
    ]),
    Application.find({ userId }).sort({ applicationDate: -1 }).limit(5).lean(),
    Application.find({ userId, status: 'Interview', interviewDate: { $gte: now } }).sort({ interviewDate: 1 }).limit(5).lean()
  ]);
  const byStatus = Object.fromEntries(counts.map(({ _id, count }) => [_id, count]));
  const total = Object.values(byStatus).reduce((sum, count) => sum + count, 0);
  const monthlyMap = new Map(monthly.map(({ _id, count }) => [`${_id.year}-${_id.month}`, count]));
  const activity = Array.from({ length: 6 }, (_, index) => {
    const date = new Date(now.getFullYear(), now.getMonth() - 5 + index, 1);
    return { month: date.toLocaleString('en', { month: 'short' }), applications: monthlyMap.get(`${date.getFullYear()}-${date.getMonth() + 1}`) || 0 };
  });
  const statuses = Object.fromEntries(APPLICATION_STATUSES.map((status) => [status, byStatus[status] || 0]));
  res.json({
    stats: {
      total, applied: statuses.Applied, assessment: statuses.Assessment, interviews: statuses.Interview,
      offers: statuses.Offered, rejected: statuses.Rejected,
      successRate: total ? Math.round((statuses.Offered / total) * 100) : 0
    },
    statuses, activity, recentApplications, upcomingInterviews
  });
});
