const express = require('express');
const router = express.Router();
const {
  assignFeeToStudent,
  getAssignedFees,
  getAssignedFeeById,
  getAssignedFeesByStudent,
  updateAssignedFee,
  deleteAssignedFee
} = require('../controllers/assignFeeController');
const { protect, authorizePermission, checkStudentOrAdmin } = require('../middleware/authMiddleware');

router.use(protect);

router.route('/')
  .post(authorizePermission('fees', 'create'), assignFeeToStudent)
  .get(authorizePermission('fees', 'view'), getAssignedFees);

router.route('/:id')
  .get(authorizePermission('fees', 'view'), getAssignedFeeById)
  .put(authorizePermission('fees', 'edit'), updateAssignedFee)
  .patch(authorizePermission('fees', 'edit'), updateAssignedFee)
  .delete(authorizePermission('fees', 'delete'), deleteAssignedFee);

router.get('/student/:studentId', checkStudentOrAdmin, getAssignedFeesByStudent);

module.exports = router;
