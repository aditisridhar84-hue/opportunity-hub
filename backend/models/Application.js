/**
 * models/Application.js
 * Tracks every student's application to an opportunity
 */
const mongoose = require('mongoose');

const applicationSchema = new mongoose.Schema({
  userId:        { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  opportunityId: { type: mongoose.Schema.Types.ObjectId, ref: 'Opportunity', required: true },
  status: {
    type: String,
    enum: ['applied','pending','under_review','accepted','rejected'],
    default: 'applied',
  },
  matchScore:  { type: Number, default: 0 },  // AI match % at time of apply
  notes:       { type: String, default: '' },
  appliedAt:   { type: Date, default: Date.now },
}, { timestamps: true });

// A user can only apply once per opportunity
applicationSchema.index({ userId: 1, opportunityId: 1 }, { unique: true });

module.exports = mongoose.model('Application', applicationSchema);
