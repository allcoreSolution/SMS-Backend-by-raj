const express = require('express');
const router = express.Router();
const { getAllTransactions } = require('../controllers/allTransactionsController');
const { protect, authorizePermission } = require('../middleware/authMiddleware');

router.use(protect);

/**
 * @app_access Admin App / Accountant / Permitted Role (fees.view)
 */
router.get('/', authorizePermission('fees', 'view'), getAllTransactions);

module.exports = router;
