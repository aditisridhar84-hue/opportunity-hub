/**
 * server.js — Opportunity Hub API Entry Point
 */
const express   = require('express');
const mongoose  = require('mongoose');
const cors      = require('cors');
const path      = require('path');
require('dotenv').config();

const app = express();

app.use(cors({ origin: process.env.FRONTEND_URL || '*', credentials: true }));
app.use(express.json({ limit: '15mb' }));
app.use(express.urlencoded({ extended: true }));
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));
app.use(express.static(path.join(__dirname, '../frontend')));

// API Routes
app.use('/api/auth',          require('./routes/auth'));
app.use('/api/opportunities',  require('./routes/opportunities'));
app.use('/api/applications',  require('./routes/applications'));
app.use('/api/users',         require('./routes/users'));
app.use('/api/analytics',     require('./routes/analytics'));
app.use('/api/alerts',        require('./routes/alerts'));

app.get('/api/health', (_req, res) => res.json({ status: 'OK', ts: new Date() }));

// SPA fallback
app.get('*', (_req, res) =>
  res.sendFile(path.join(__dirname, '../frontend/index.html'))
);

// Global error handler
app.use((err, _req, res, _next) => {
  console.error('[ERROR]', err.message);
  res.status(err.status || 500).json({ success: false, message: err.message || 'Server error' });
});

const PORT = process.env.PORT || 5000;
mongoose
  .connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/opportunity_hub')
  .then(() => {
    console.log('✅  MongoDB connected');
    app.listen(PORT, () => console.log(`🚀  http://localhost:${PORT}`));
  })
  .catch(err => { console.error('❌  DB error:', err.message); process.exit(1); });

module.exports = app;
