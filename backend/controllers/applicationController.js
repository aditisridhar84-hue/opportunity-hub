/**
 * controllers/applicationController.js
 * Apply, track, and manage student applications
 */
const Application = require('../models/Application');
const Opportunity = require('../models/Opportunity');
const { computeMatchScore } = require('../utils/aiMatch');

// POST /api/applications  — student applies
exports.apply = async (req, res) => {
  try {
    const { opportunityId } = req.body;
    const opp = await Opportunity.findById(opportunityId);
    if (!opp) return res.status(404).json({ success: false, message: 'Opportunity not found' });

    const matchScore = computeMatchScore(req.user, opp);

    const app = await Application.create({
      userId: req.user._id,
      opportunityId,
      matchScore,
      status: 'applied',
    });

    // Increment counter on the opportunity
    await Opportunity.findByIdAndUpdate(opportunityId, { $inc: { applicationCount: 1 } });

    res.status(201).json({ success: true, data: app });
  } catch (err) {
    if (err.code === 11000)
      return res.status(400).json({ success: false, message: 'Already applied to this opportunity' });
    res.status(400).json({ success: false, message: err.message });
  }
};

// GET /api/applications  — get current user's applications
exports.getMyApplications = async (req, res) => {
  try {
    const { status } = req.query;
    const filter = { userId: req.user._id };
    if (status && status !== 'all') filter.status = status;

    const apps = await Application.find(filter)
      .populate('opportunityId', 'title company deadline type logoEmoji logoBg stipend')
      .sort('-appliedAt')
      .lean();

    res.json({ success: true, count: apps.length, data: apps });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// GET /api/applications/all  — admin: all applications
exports.getAllApplications = async (req, res) => {
  try {
    const apps = await Application.find()
      .populate('userId', 'name email branch year')
      .populate('opportunityId', 'title company')
      .sort('-appliedAt')
      .lean();
    res.json({ success: true, count: apps.length, data: apps });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// PATCH /api/applications/:id/status  — admin updates status
exports.updateStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const app = await Application.findByIdAndUpdate(
      req.params.id, { status }, { new: true }
    ).populate('opportunityId', 'title');
    if (!app) return res.status(404).json({ success: false, message: 'Not found' });
    res.json({ success: true, data: app });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
};
