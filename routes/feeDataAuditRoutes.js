const express = require('express');
const router = express.Router();
const { getAudits, runIntegrityCheck } = require('../controllers/feeDataAuditController');
const { protect, authorizePermission } = require('../middleware/authMiddleware');

router.use(protect);

router.get('/', authorizePermission('fees', 'view'), getAudits);
router.post('/scan', authorizePermission('fees', 'manage'), runIntegrityCheck);

module.exports = router;
