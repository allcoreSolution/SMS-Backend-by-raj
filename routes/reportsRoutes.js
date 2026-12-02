const express = require('express');
const router = express.Router();
const { protect, authorizePermission } = require('../middleware/authMiddleware');
const reportsController = require('../controllers/reportsController');

router.use(protect);

// Reports Hub Analytics & Filters
router.get('/overview', authorizePermission(['reports.view', 'students.view', 'fees.view', 'accounts.view', 'hr.view']), reportsController.getReportsOverview);
router.get('/filters', reportsController.getFilters);

// Category Domain Reports
router.get('/students', authorizePermission(['reports.view', 'students.view']), reportsController.getStudentReport);
router.get('/finance', authorizePermission(['reports.view', 'fees.view', 'accounts.view']), reportsController.getFinanceReport);
router.get('/attendance', authorizePermission(['reports.view', 'students.attendance.manage', 'attendance.view']), reportsController.getAttendanceReport);
router.get('/academics', authorizePermission(['reports.view', 'academics.view', 'exams.view']), reportsController.getAcademicReport);
router.get('/staff', authorizePermission(['reports.view', 'hr.view']), reportsController.getStaffReport);

module.exports = router;
