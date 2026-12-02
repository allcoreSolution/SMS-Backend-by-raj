const express = require('express');
const router = express.Router();
const {
  getBankAccounts,
  createBankAccount,
  updateBankAccount,
  deleteBankAccount
} = require('../controllers/bankAccountController');
const { protect, authorizePermission } = require('../middleware/authMiddleware');

router.use(protect);

router.route('/')
  .get(authorizePermission('accounts', 'view'), getBankAccounts)
  .post(authorizePermission('accounts', 'create'), createBankAccount);

router.route('/:id')
  .put(authorizePermission('accounts', 'edit'), updateBankAccount)
  .delete(authorizePermission('accounts', 'delete'), deleteBankAccount);

module.exports = router;
