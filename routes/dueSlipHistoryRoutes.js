const express = require('express');
const router = express.Router();
const { getDueSlipHistory, deleteDueSlipBatch } = require('../controllers/dueSlipHistoryController');
const { protect, authorizePermission } = require('../middleware/authMiddleware');

router.use(protect);

router.get('/', authorizePermission('fees', 'view'), getDueSlipHistory);
router.delete('/:id', authorizePermission('fees', 'delete'), deleteDueSlipBatch);

module.exports = router;
