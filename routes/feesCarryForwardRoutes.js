const express = require('express');
const router = express.Router();
const { carryForwardDues, getCarryForwardRecords } = require('../controllers/feesCarryForwardController');
const { protect, authorizePermission } = require('../middleware/authMiddleware');

router.use(protect);

router.get('/', authorizePermission('fees', 'view'), getCarryForwardRecords);
router.post('/', authorizePermission('fees', 'edit'), carryForwardDues);

module.exports = router;

