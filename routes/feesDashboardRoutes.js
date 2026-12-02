const express = require('express');
const router = express.Router();
const { getDashboardStats } = require('../controllers/feesDashboardController');
const { protect, authorizePermission } = require('../middleware/authMiddleware');

router.use(protect);

router.get('/', authorizePermission('fees', 'view'), getDashboardStats);

module.exports = router;
