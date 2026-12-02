const express = require('express');
const router = express.Router();
const { 
  addExpense, 
  getExpenses, 
  updateExpense, 
  deleteExpense 
} = require('../controllers/expenseController');
const { uploadAttachment } = require('../middleware/uploadMiddleware');
const { protect, authorizePermission } = require('../middleware/authMiddleware');

router.use(protect);

router.post('/', authorizePermission('accounts', 'create'), uploadAttachment, addExpense);
router.get('/', authorizePermission('accounts', 'view'), getExpenses);
router.put('/:id', authorizePermission('accounts', 'edit'), updateExpense);
router.delete('/:id', authorizePermission('accounts', 'delete'), deleteExpense);

module.exports = router;
