const express = require('express');
const router = express.Router();
const {
  createFeeDiscount,
  getFeeDiscounts,
  getFeeDiscountById,
  updateFeeDiscount,
  deleteFeeDiscount
} = require('../controllers/feeDiscountController');
const { protect, authorizePermission } = require('../middleware/authMiddleware');

router.use(protect);

router.route('/')
  .post(authorizePermission('fees', 'create'), createFeeDiscount)
  .get(authorizePermission('fees', 'view'), getFeeDiscounts);

router.route('/:id')
  .get(authorizePermission('fees', 'view'), getFeeDiscountById)
  .put(authorizePermission('fees', 'edit'), updateFeeDiscount)
  .patch(authorizePermission('fees', 'edit'), updateFeeDiscount)
  .delete(authorizePermission('fees', 'delete'), deleteFeeDiscount);

module.exports = router;
