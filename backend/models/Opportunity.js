/**
 * models/Opportunity.js
 * Internships, scholarships, hackathons, research positions
 */
const mongoose = require('mongoose');

const opportunitySchema = new mongoose.Schema({
  title:       { type: String, required: true, trim: true },
  company:     { type: String, required: true, trim: true },
  type:        { type: String, enum: ['internship','job','research','hackathon','fellowship','scholarship','govt','contest'], required: true },
  description: { type: String, required: true },
  skillsRequired: { type: [String], default: [] },
  eligibility: {
    branches:  { type: [String], default: [] }, // empty = all
    minYear:   { type: Number, default: 1 },
    maxYear:   { type: Number, default: 4 },
    minCgpa:   { type: Number, default: 0 },
  },
  stipend:          { type: String, default: 'Unpaid' },
  location:         { type: String, default: 'Remote' },
  deadline:         { type: Date, required: true },
  applyLink:        { type: String, default: null },
  logoEmoji:        { type: String, default: '🎯' },
  logoBg:           { type: String, default: '#1e3a8a' },
  isActive:         { type: Boolean, default: true },
  postedBy:         { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  applicationCount: { type: Number, default: 0 },
  tags:             { type: [String], default: [] },
  source:           { type: String, default: null },
  eligText:         { type: String, default: '' },
}, { timestamps: true });

// Full-text index for search
opportunitySchema.index({ title: 'text', company: 'text', description: 'text' });

// Virtual: days until deadline
opportunitySchema.virtual('daysLeft').get(function() {
  return Math.ceil((this.deadline - new Date()) / 86400000);
});

// Virtual: is urgent (≤7 days)
opportunitySchema.virtual('isUrgent').get(function() {
  return this.daysLeft <= 7 && this.daysLeft >= 0;
});

opportunitySchema.set('toJSON', { virtuals: true });
opportunitySchema.set('toObject', { virtuals: true });

module.exports = mongoose.model('Opportunity', opportunitySchema);
