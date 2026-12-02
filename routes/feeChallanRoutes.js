const express = require('express');
const router = express.Router();
const {
  generateChallan,
  getFeeChallans,
  getFeeChallansByStudent,
  getFeeChallanByNo,
  updateChallan,
  markChallanPaid,
  deleteChallan
} = require('../controllers/feeChallanController');
const { protect, authorizePermission, checkStudentOrAdmin } = require('../middleware/authMiddleware');
const { isFullAdmin, hasPermission, getRoleName } = require('../utils/permissionUtils');
const FeeChallan = require('../models/FeeChallan');

// Custom helper to verify if student/parent owns the challan or caller has fees.view
const checkChallanOwnerOrAdmin = async (req, res, next) => {
  if (isFullAdmin(req.user) || hasPermission(req.user, 'fees', 'view')) {
    return next();
  }
  const roleName = getRoleName(req.user);

  try {
    const idOrNo = req.params.challanNo;
    const isObjectId = idOrNo && idOrNo.match(/^[0-9a-fA-F]{24}$/);
    const query = isObjectId
      ? { $or: [{ _id: idOrNo }, { challanNo: idOrNo }] }
      : { challanNo: idOrNo };

    const challan = await FeeChallan.findOne(query).populate('student');
    if (!challan) return res.status(404).json({ success: false, message: 'Challan not found' });

    const userEmail = String(req.user?.email || '').toLowerCase();
    const studentEmail = String(challan.student?.studentEmail || challan.student?.email || '').toLowerCase();
    const guardianEmail = String(challan.student?.guardianEmail || challan.student?.parentEmail || '').toLowerCase();

    if ((roleName === 'Student' || roleName === 'Parent') && userEmail && (userEmail === studentEmail || userEmail === guardianEmail)) {
      return next();
    }

    return res.status(403).json({ success: false, message: 'Forbidden: You do not have permission to view this challan.' });
  } catch (e) {
    return res.status(500).json({ success: false, message: e.message });
  }
};

// All routes require authentication
router.use(protect);

router.route('/')
  .post(authorizePermission('fees', 'create'), generateChallan)
  .get(authorizePermission('fees', 'view'), getFeeChallans);

router.route('/:id')
  .put(authorizePermission('fees', 'edit'), updateChallan)
  .delete(authorizePermission('fees', 'delete'), deleteChallan);

router.patch('/:challanNo/pay', authorizePermission(['fees.collect.manage', 'fees.edit']), markChallanPaid);
router.get('/student/:studentId', checkStudentOrAdmin, getFeeChallansByStudent);
router.get('/:challanNo', checkChallanOwnerOrAdmin, getFeeChallanByNo);

module.exports = router;
