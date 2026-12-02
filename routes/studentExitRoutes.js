const express = require('express');
const router = express.Router();
const { protect, authorizePermission } = require('../middleware/authMiddleware');
const {
  getExitRecords,
  createExitRecord,
  cancelExitRecord
} = require('../controllers/studentExitController');

router.use(protect);

router.route('/')
  .get(authorizePermission('students', 'view'), getExitRecords)
  .post(authorizePermission('students.exit', 'create'), createExitRecord);

router.route('/:id')
  .delete(authorizePermission('students.exit', 'delete'), cancelExitRecord);

module.exports = router;
