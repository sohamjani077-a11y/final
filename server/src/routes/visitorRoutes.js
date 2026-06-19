const express = require('express');
const { protect, requireRole } = require('../middleware/auth');
const { upload, createVisitor, listVisitors, getVisitor } = require('../controllers/visitorController');

const router = express.Router();

router.post('/public', upload.single('photo'), createVisitor);
router.use(protect);
router.get('/', requireRole('admin', 'security', 'employee'), listVisitors);
router.get('/:id', requireRole('admin', 'security', 'employee'), getVisitor);
router.post('/', requireRole('admin', 'security', 'employee'), upload.single('photo'), createVisitor);

module.exports = router;
