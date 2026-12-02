const express = require('express');
const router = express.Router();
const { protect, authorizePermission, checkStudentOrAdmin } = require('../middleware/authMiddleware');
const { 
  markAttendance, 
  getAttendanceByClass, 
  getStudentAttendance, 
  deleteAttendance, 
  getQRScanLogs, 
  getQRAttendanceReport, 
  recordQRScan,
  getAttendanceSummary
} = require('../controllers/attendanceController');

router.use(protect);

// Define API routes
router.get('/summary', authorizePermission(['students.attendance.manage', 'attendance.view', 'students.view']), getAttendanceSummary);
router.get('/', authorizePermission(['students.attendance.manage', 'attendance.view', 'students.view']), getAttendanceByClass);
router.post('/', authorizePermission(['students.attendance.manage', 'attendance.create']), markAttendance);
router.post('/mark', authorizePermission(['students.attendance.manage', 'attendance.create']), markAttendance);
router.post('/qr-scan', authorizePermission(['students.attendance.manage', 'attendance.create']), recordQRScan);
router.get('/class-date', authorizePermission(['students.attendance.manage', 'attendance.view', 'students.view']), getAttendanceByClass);
router.get('/student/:studentId', checkStudentOrAdmin, getStudentAttendance);
router.get('/qr-scan-logs', authorizePermission(['students.attendance.manage', 'attendance.view']), getQRScanLogs);
router.get('/qr-report', authorizePermission(['students.attendance.manage', 'attendance.view']), getQRAttendanceReport);
router.delete('/:id', authorizePermission(['students.attendance.manage', 'attendance.delete']), deleteAttendance);

module.exports = router;
