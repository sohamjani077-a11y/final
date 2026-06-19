const express = require('express');
const { protect, requireRole } = require('../middleware/auth');
const {
  createPublicRequest,
  createAppointment,
  listAppointments,
  updateStatus
} = require('../controllers/appointmentController');

const router = express.Router();

router.post('/public-request', createPublicRequest);
router.use(protect);
router.get('/', requireRole('admin', 'security', 'employee'), listAppointments);
router.post('/', requireRole('admin', 'employee'), createAppointment);
router.patch('/:id/status', requireRole('admin', 'employee', 'security'), updateStatus);

module.exports = router;
