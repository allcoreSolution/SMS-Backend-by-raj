const express = require('express');
const router = express.Router();
const { getAccountsDashboard } = require('../controllers/accountsDashboardController');
const { protect, authorizePermission } = require('../middleware/authMiddleware');

router.use(protect);

router.get('/dashboard', authorizePermission('accounts', 'view'), getAccountsDashboard);

module.exports = router;
