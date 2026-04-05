/**
 * controllers/analyticsController.js - Real-data analytics from DB
 */
const Application  = require('../models/Application');
const Opportunity  = require('../models/Opportunity');
const User         = require('../models/User');

// GET /api/analytics/overview
exports.getOverview = async (req, res) => {
  try {
    const [totalStudents, totalApplications, totalOpportunities, accepted] = await Promise.all([
      User.countDocuments({ role: 'student' }),
      Application.countDocuments(),
      Opportunity.countDocuments({ isActive: true }),
      Application.countDocuments({ status: 'accepted' }),
    ]);

    // Average AI match score across all applications
    const matchAgg = await Application.aggregate([
      { $group: { _id: null, avgMatch: { $avg: '$matchScore' } } }
    ]);
    const avgMatch = matchAgg[0] ? Math.round(matchAgg[0].avgMatch) : 0;
    const successRate = totalApplications > 0 ? Math.round((accepted / totalApplications) * 100) : 0;

    res.json({ success: true, data: { totalStudents, totalApplications, totalOpportunities, avgMatch, successRate } });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// GET /api/analytics/by-branch
exports.getByBranch = async (req, res) => {
  try {
    const data = await Application.aggregate([
      { $lookup: { from: 'users', localField: 'userId', foreignField: '_id', as: 'user' } },
      { $unwind: '$user' },
      { $group: { _id: '$user.branch', count: { $sum: 1 } } },
      { $sort: { count: -1 } }
    ]);
    res.json({ success: true, data });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// GET /api/analytics/match-distribution
exports.getMatchDistribution = async (req, res) => {
  try {
    const data = await Application.aggregate([
      {
        $bucket: {
          groupBy: '$matchScore',
          boundaries: [0, 60, 75, 90, 101],
          default: 'Other',
          output: { count: { $sum: 1 } }
        }
      }
    ]);
    res.json({ success: true, data });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// GET /api/analytics/applications-over-time
exports.getOverTime = async (req, res) => {
  try {
    const data = await Application.aggregate([
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$appliedAt' } },
          count: { $sum: 1 }
        }
      },
      { $sort: { _id: 1 } },
      { $limit: 30 }
    ]);
    res.json({ success: true, data });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
