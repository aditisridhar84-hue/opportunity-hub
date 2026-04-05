/**
 * controllers/alertController.js
 * Smart alerts: urgent deadlines + new opportunities
 */
const Opportunity = require('../models/Opportunity');
const Application = require('../models/Application');

// GET /api/alerts
exports.getAlerts = async (req, res) => {
  try {
    const now = new Date();
    const in7  = new Date(now.getTime() + 7  * 86400000);
    const in30 = new Date(now.getTime() + 30 * 86400000);
    const week = new Date(now.getTime() - 7  * 86400000);

    // Urgent: active opps closing within 7 days
    const urgent = await Opportunity.find({
      isActive: true, deadline: { $gte: now, $lte: in7 }
    }).lean();

    // New this week
    const newThisWeek = await Opportunity.find({
      isActive: true, createdAt: { $gte: week }
    }).lean();

    // User's application status updates (if logged in)
    let myUpdates = [];
    if (req.user) {
      myUpdates = await Application.find({ userId: req.user._id })
        .populate('opportunityId', 'title company')
        .sort('-updatedAt')
        .limit(10)
        .lean();
    }

    const addMeta = o => ({
      ...o,
      daysLeft: Math.ceil((new Date(o.deadline) - now) / 86400000),
    });

    res.json({
      success: true,
      data: {
        urgent: urgent.map(addMeta),
        newThisWeek,
        myUpdates,
      }
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
