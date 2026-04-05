/**
 * controllers/opportunityController.js
 * CRUD + AI-ranked listing for opportunities
 */
const Opportunity = require('../models/Opportunity');
const { rankOpportunities, computeMatchScore } = require('../utils/aiMatch');

// GET /api/opportunities
// Supports: ?q=search&type=filter&sort=match|deadline&limit=N
exports.getAll = async (req, res) => {
  try {
    const { q, type, sort, limit = 50 } = req.query;
    const filter = { isActive: true };

    if (type && type !== 'all') filter.type = type;
    if (q) filter.$text = { $search: q };

    let opps = await Opportunity.find(filter).lean();

    // AI ranking if user is authenticated
    if (req.user) {
      opps = rankOpportunities(req.user, opps);
    }

    // Sort by deadline urgency if requested
    if (sort === 'deadline') {
      opps.sort((a, b) => new Date(a.deadline) - new Date(b.deadline));
    }

    // Add daysLeft and isUrgent to lean objects
    opps = opps.map(o => {
      const daysLeft = Math.ceil((new Date(o.deadline) - new Date()) / 86400000);
      return { ...o, daysLeft, isUrgent: daysLeft <= 7 && daysLeft >= 0 };
    });

    res.json({ success: true, count: opps.length, data: opps.slice(0, Number(limit)) });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// GET /api/opportunities/:id
exports.getOne = async (req, res) => {
  try {
    const opp = await Opportunity.findById(req.params.id);
    if (!opp) return res.status(404).json({ success: false, message: 'Not found' });
    const result = opp.toObject();
    if (req.user) result.matchScore = computeMatchScore(req.user, opp);
    res.json({ success: true, data: result });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// POST /api/opportunities  (admin only)
exports.create = async (req, res) => {
  try {
    const opp = await Opportunity.create({ ...req.body, postedBy: req.user._id });
    res.status(201).json({ success: true, data: opp });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
};

// PUT /api/opportunities/:id  (admin only)
exports.update = async (req, res) => {
  try {
    const opp = await Opportunity.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!opp) return res.status(404).json({ success: false, message: 'Not found' });
    res.json({ success: true, data: opp });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
};

// DELETE /api/opportunities/:id  (admin only)
exports.remove = async (req, res) => {
  try {
    await Opportunity.findByIdAndUpdate(req.params.id, { isActive: false });
    res.json({ success: true, message: 'Removed' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
