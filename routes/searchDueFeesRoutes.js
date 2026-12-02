const express = require('express');
const router = express.Router();
const { searchDueFees, searchStudentDueFees } = require('../controllers/searchDueFeesController');
const { protect, authorizePermission, checkStudentOrAdmin } = require('../middleware/authMiddleware');

router.use(protect);

router.get('/', authorizePermission('fees', 'view'), searchDueFees);
router.get('/student/my-dues', checkStudentOrAdmin, searchStudentDueFees);

module.exports = router;
