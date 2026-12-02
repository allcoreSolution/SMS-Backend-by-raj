const express = require('express');
const router = express.Router();
const {
  collectFee,
  getFeeReceipts,
  getFeeReceiptById,
  updateFeeReceipt,
  deleteFeeReceipt,
  getMyFeeReceipts
} = require('../controllers/feeCollectionController');
const { protect, authorizePermission, checkStudentOrAdmin } = require('../middleware/authMiddleware');
const { isFullAdmin, hasPermission, getRoleName } = require('../utils/permissionUtils');
const FeeCollection = require('../models/FeeCollection');

// Custom helper to verify if student/parent owns the receipt or caller has fees.view
const checkReceiptOwnerOrAdmin = async (req, res, next) => {
  if (isFullAdmin(req.user) || hasPermission(req.user, 'fees', 'view')) {
    return next();
  }
  const roleName = getRoleName(req.user);

  try {
    const receipt = await FeeCollection.findById(req.params.id).populate('student');
    if (!receipt) return res.status(404).json({ success: false, message: 'Receipt not found' });

    const userEmail = String(req.user?.email || '').toLowerCase();
    const studentEmail = String(receipt.student?.studentEmail || receipt.student?.email || '').toLowerCase();
    const guardianEmail = String(receipt.student?.guardianEmail || receipt.student?.parentEmail || '').toLowerCase();

    if ((roleName === 'Student' || roleName === 'Parent') && userEmail && (userEmail === studentEmail || userEmail === guardianEmail)) {
      return next();
    }

    return res.status(403).json({ success: false, message: 'Forbidden: You do not own this receipt' });
  } catch (e) {
    return res.status(500).json({ success: false, message: e.message });
  }
};

router.use(protect);

router.route('/')
  .post(authorizePermission(['fees.collect.manage', 'fees.create']), collectFee)
  .get(authorizePermission('fees', 'view'), getFeeReceipts);

// Student fetching their own receipts
router.get('/student/my-receipts', checkStudentOrAdmin, getMyFeeReceipts);

router.route('/:id')
  .get(checkReceiptOwnerOrAdmin, getFeeReceiptById)
  .put(authorizePermission('fees', 'edit'), updateFeeReceipt)
  .patch(authorizePermission('fees', 'edit'), updateFeeReceipt)
  .delete(authorizePermission('fees', 'delete'), deleteFeeReceipt);

module.exports = router;
