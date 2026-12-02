const express = require('express');
const router = express.Router();
const {
  getIncomeHeads,
  createIncomeHead,
  updateIncomeHead,
  deleteIncomeHead
} = require('../controllers/incomeHeadController');
const { protect, authorizePermission } = require('../middleware/authMiddleware');

router.use(protect);

router.route('/')
  .get(authorizePermission('accounts', 'view'), getIncomeHeads)
  .post(authorizePermission('accounts', 'create'), createIncomeHead);

router.route('/:id')
  .put(authorizePermission('accounts', 'edit'), updateIncomeHead)
  .delete(authorizePermission('accounts', 'delete'), deleteIncomeHead);

module.exports = router;
