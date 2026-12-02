const express = require('express');
const router = express.Router();
const {
  createStaff,
  getStaffs,
  getStaffById,
  updateStaff,
  deleteStaff
} = require('../controllers/staffController');
const { uploadStaffPhoto } = require('../middleware/uploadMiddleware');
const { protect, authorizePermission } = require('../middleware/authMiddleware');

// Staff management routes require authentication
router.use(protect);

// Staff CRUD operations (GET allows self-lookup inside controller; mutations enforce HR permissions)
router.route('/')
  .post(authorizePermission('hr', 'create'), uploadStaffPhoto, createStaff)
  .get(getStaffs);

router.route('/:id')
  .get(getStaffById)
  .put(uploadStaffPhoto, updateStaff)
  .patch(uploadStaffPhoto, updateStaff)
  .delete(authorizePermission('hr', 'delete'), deleteStaff);

module.exports = router;
