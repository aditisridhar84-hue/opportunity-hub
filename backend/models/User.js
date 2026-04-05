/**
 * models/User.js
 * Stores student profile, credentials, skills — used for AI matching
 */
const mongoose = require('mongoose');
const bcrypt   = require('bcryptjs');

const userSchema = new mongoose.Schema({
  name:      { type: String, required: true, trim: true, maxlength: 100 },
  email:     { type: String, required: true, unique: true, lowercase: true, trim: true },
  password:  { type: String, required: true, minlength: 6, select: false },
  role:      { type: String, enum: ['student','admin'], default: 'student' },
  branch:    { type: String, enum: ['CSE','ECE','ME','CE','EE','IT','Other'], default: 'CSE' },
  year:      { type: Number, enum: [1,2,3,4], default: 2 },
  skills:    { type: [String], default: [] },
  interests: { type: [String], default: [] },
  cgpa:      { type: Number, min: 0, max: 10, default: null },
  phone:     { type: String, default: null },
  linkedin:  { type: String, default: null },
  github:    { type: String, default: null },
  resumeUrl: { type: String, default: null },
}, { timestamps: true });

// Hash password before save
userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 12);
  next();
});

// Compare candidate password
userSchema.methods.comparePassword = function(candidate) {
  return bcrypt.compare(candidate, this.password);
};

module.exports = mongoose.model('User', userSchema);
