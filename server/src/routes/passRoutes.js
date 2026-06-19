const express = require('express');
const { protect, requireRole } = require('../middleware/auth');
const { issuePass, listPasses, scanPass, downloadPdf } = require('../controllers/passController');

const router = express.Router();

router.use(protect);
router.get('/', requireRole('admin', 'security', 'employee'), listPasses);
router.post('/issue', requireRole('admin', 'security'), issuePass);
router.post('/scan', requireRole('admin', 'security'), scanPass);
router.get('/:id/pdf', requireRole('admin', 'security', 'employee'), downloadPdf);

module.exports = router;
