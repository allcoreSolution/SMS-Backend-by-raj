const express = require('express');
const router = express.Router();
const {
  createFeeGroup,
  getFeeGroups,
  getFeeGroupById,
  updateFeeGroup,
  deleteFeeGroup
} = require('../controllers/feeGroupController');
const { protect, authorizePermission } = require('../middleware/authMiddleware');

router.use(protect);

router.route('/')
  .post(authorizePermission('fees', 'create'), createFeeGroup)
  .get(authorizePermission('fees', 'view'), getFeeGroups);

router.route('/:id')
  .get(authorizePermission('fees', 'view'), getFeeGroupById)
  .put(authorizePermission('fees', 'edit'), updateFeeGroup)
  .patch(authorizePermission('fees', 'edit'), updateFeeGroup)
  .delete(authorizePermission('fees', 'delete'), deleteFeeGroup);

module.exports = router;
