const express = require('express');
const router = express.Router();
const {
  getDueFees,
  getStudentDues,
  carryForwardDues,
  getDashboardStats,
  getTransactionsLedger
} = require('../controllers/financeReportController');
const { protect, authorizePermission, checkStudentOrAdmin } = require('../middleware/authMiddleware');

// All routes require authentication
router.use(protect);

router.get('/due-fees', authorizePermission(['fees.due.view', 'fees.view', 'students.view']), getDueFees);
router.get('/student-dues/:studentId', checkStudentOrAdmin, getStudentDues);
router.post('/carry-forward', authorizePermission('fees', 'edit'), carryForwardDues);
router.get('/dashboard', authorizePermission(['fees.view', 'accounts.view', 'reports.view']), getDashboardStats);
router.get('/transactions', authorizePermission(['fees.view', 'accounts.view']), getTransactionsLedger);

module.exports = router;
