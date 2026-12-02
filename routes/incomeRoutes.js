const express = require('express');
const router = express.Router();
const {
  getIncomes,
  createIncome,
  updateIncome,
  deleteIncome
} = require('../controllers/incomeController');
const { protect, authorizePermission } = require('../middleware/authMiddleware');

router.use(protect);

router.route('/')
  .get(authorizePermission('accounts', 'view'), getIncomes)
  .post(authorizePermission('accounts', 'create'), createIncome);

router.route('/:id')
  .put(authorizePermission('accounts', 'edit'), updateIncome)
  .delete(authorizePermission('accounts', 'delete'), deleteIncome);

module.exports = router;
