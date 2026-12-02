const express = require('express');
const router = express.Router();
const { generateDueSlips, getDueSlipsStatus } = require('../controllers/generateDueSlipController');
const { protect, authorizePermission } = require('../middleware/authMiddleware');

router.use(protect);

router.get('/', authorizePermission('fees', 'view'), getDueSlipsStatus);
router.post('/', authorizePermission('fees', 'create'), generateDueSlips);

module.exports = router;

