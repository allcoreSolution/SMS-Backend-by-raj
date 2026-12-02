const express = require('express');
const router = express.Router();
const { getOnlineTransactions } = require('../controllers/onlineTransactionsController');
const { protect, authorizePermission } = require('../middleware/authMiddleware');

router.use(protect);

router.get('/', authorizePermission('fees', 'view'), getOnlineTransactions);

module.exports = router;
