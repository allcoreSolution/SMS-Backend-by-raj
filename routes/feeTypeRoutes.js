const express = require('express');
const router = express.Router();
const {
  createFeeType,
  getFeeTypes,
  getFeeTypeById,
  updateFeeType,
  deleteFeeType
} = require('../controllers/feeTypeController');
const { protect, authorizePermission } = require('../middleware/authMiddleware');

router.use(protect);

router.route('/')
  .post(authorizePermission('fees', 'create'), createFeeType)
  .get(authorizePermission('fees', 'view'), getFeeTypes);

router.route('/:id')
  .get(authorizePermission('fees', 'view'), getFeeTypeById)
  .put(authorizePermission('fees', 'edit'), updateFeeType)
  .patch(authorizePermission('fees', 'edit'), updateFeeType)
  .delete(authorizePermission('fees', 'delete'), deleteFeeType);

module.exports = router;
