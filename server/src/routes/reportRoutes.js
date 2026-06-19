const express = require('express');
const { protect, requireRole } = require('../middleware/auth');
const { summary, exportCsv } = require('../controllers/reportController');

const router = express.Router();

router.use(protect);
router.get('/summary', requireRole('admin', 'security', 'employee'), summary);
router.get('/export.csv', requireRole('admin', 'security', 'employee'), exportCsv);

module.exports = router;
