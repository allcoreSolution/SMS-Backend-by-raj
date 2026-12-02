const express = require('express');
const router = express.Router();
const {
  getExpenseHeads,
  createExpenseHead,
  updateExpenseHead,
  deleteExpenseHead
} = require('../controllers/expenseHeadController');
const { protect, authorizePermission } = require('../middleware/authMiddleware');

router.use(protect);

router.route('/')
  .get(authorizePermission('accounts', 'view'), getExpenseHeads)
  .post(authorizePermission('accounts', 'create'), createExpenseHead);

router.route('/:id')
  .put(authorizePermission('accounts', 'edit'), updateExpenseHead)
  .delete(authorizePermission('accounts', 'delete'), deleteExpenseHead);

module.exports = router;
