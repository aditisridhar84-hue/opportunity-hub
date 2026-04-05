const router = require('express').Router();
const ctrl = require('../controllers/analyticsController');
const { protect } = require('../middleware/auth');
router.get('/overview', protect, ctrl.getOverview);
router.get('/by-branch', protect, ctrl.getByBranch);
router.get('/match-distribution', protect, ctrl.getMatchDistribution);
router.get('/applications-over-time', protect, ctrl.getOverTime);
module.exports = router;
