const express = require('express');
const router = express.Router();
const {
  createStudent,
  getStudents,
  getStudentDashboardStats,
  getStudentById,
  updateStudent,
  updateStudentPhoto,
  deleteStudent
} = require('../controllers/studentController');
const { protect, authorizePermission, checkStudentOrAdmin } = require('../middleware/authMiddleware');
const { uploadStudentAdmissionFiles } = require('../middleware/uploadMiddleware');
const { hasPermission } = require('../utils/permissionUtils');

router.use(protect);

// Allow either student/parent owning the record OR authorized staff with students.view / students.edit
const allowStudentOwnerOrPerm = (action) => (req, res, next) => {
  if (hasPermission(req.user, 'students', action)) return next();
  return checkStudentOrAdmin(req, res, next);
};

// Dashboard stats route
router.get('/dashboard/stats', authorizePermission('students', 'view'), getStudentDashboardStats);

router.route('/')
  .post(authorizePermission('students', 'create'), uploadStudentAdmissionFiles, createStudent)
  .get(authorizePermission('students', 'view'), getStudents);

router.post('/:id/photo', allowStudentOwnerOrPerm('edit'), uploadStudentAdmissionFiles, updateStudentPhoto);

router.route('/:id')
  .get(allowStudentOwnerOrPerm('view'), getStudentById)
  .put(allowStudentOwnerOrPerm('edit'), uploadStudentAdmissionFiles, updateStudent)
  .patch(allowStudentOwnerOrPerm('edit'), uploadStudentAdmissionFiles, updateStudent)
  .delete(authorizePermission('students', 'delete'), deleteStudent);

module.exports = router;
