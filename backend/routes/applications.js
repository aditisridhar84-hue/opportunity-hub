const router = require('express').Router();
const ctrl = require('../controllers/applicationController');
const { protect, adminOnly } = require('../middleware/auth');
router.post('/', protect, ctrl.apply);
router.get('/', protect, ctrl.getMyApplications);
router.get('/all', protect, adminOnly, ctrl.getAllApplications);
router.patch('/:id/status', protect, adminOnly, ctrl.updateStatus);
module.exports = router;
