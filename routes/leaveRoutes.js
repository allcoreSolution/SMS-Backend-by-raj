const express = require('express');
const router = express.Router();
const { protect, authorizePermission } = require('../middleware/authMiddleware');
const { 
  applyLeave, 
  getLeaves, 
  getMyLeaves, 
  updateLeaveStatus, 
  deleteLeave,
  getLeaveTypes,
  createLeaveType,
  deleteLeaveType,
  approveLeave,
  rejectLeave
} = require('../controllers/leaveController');
const { uploadAttachment } = require('../middleware/uploadMiddleware');

// Conditional upload middleware that only invokes Multer if multipart/form-data
const conditionalUpload = (req, res, next) => {
  const contentType = req.headers['content-type'] || '';
  if (contentType.toLowerCase().includes('multipart/form-data')) {
    return uploadAttachment(req, res, (err) => {
      if (err) return next(err);
      next();
    });
  }
  next();
};

router.use(protect);

// Base Leave routes
router.get('/', authorizePermission(['hr.leaves.manage', 'hr.view', 'leaves.view']), getLeaves);
router.post('/', conditionalUpload, applyLeave);
router.post('/apply', conditionalUpload, applyLeave);
router.get('/my-leaves', getMyLeaves);

// Leave Types
router.get('/types', getLeaveTypes);
router.post('/types', authorizePermission(['hr.leaves.manage', 'hr.create']), createLeaveType);
router.delete('/types/:id', authorizePermission(['hr.leaves.manage', 'hr.delete']), deleteLeaveType);

// Approval & Status
router.patch('/:id/approve', authorizePermission(['hr.leaves.manage', 'hr.approve', 'leaves.approve']), approveLeave);
router.put('/:id/approve', authorizePermission(['hr.leaves.manage', 'hr.approve', 'leaves.approve']), approveLeave);
router.patch('/:id/reject', authorizePermission(['hr.leaves.manage', 'hr.approve', 'leaves.approve']), rejectLeave);
router.put('/:id/reject', authorizePermission(['hr.leaves.manage', 'hr.approve', 'leaves.approve']), rejectLeave);
router.put('/status/:id', authorizePermission(['hr.leaves.manage', 'hr.approve', 'leaves.approve']), updateLeaveStatus);

// Delete / Withdraw
router.delete('/:id', deleteLeave);

module.exports = router;
