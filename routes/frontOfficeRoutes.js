const express = require('express');
const router = express.Router();
const { protect, authorizePermission } = require('../middleware/authMiddleware');
const {
  getFrontOfficeDashboardStats,
  // Enquiries
  getEnquiries, getEnquiryById, createEnquiry, updateEnquiry, deleteEnquiry,
  // Visitors
  getVisitors, getVisitorById, addVisitor, updateVisitor, checkoutVisitor, deleteVisitor,
  // Complaints
  getComplaints, getComplaintById, addComplaint, updateComplaint, deleteComplaint,
  // Postal
  getPostalRecords, getPostalRecordById, addPostalRecord, updatePostalRecord, deletePostalRecord,
  // Gate Passes
  getGatePasses, getGatePassById, createGatePass, updateGatePass, updateGatePassStatus, deleteGatePass,
  // Campus Workers
  getCampusWorkers, getCampusWorkerById, createCampusWorker, updateCampusWorker, addCampusWorkerLog, deleteCampusWorker
} = require('../controllers/frontOfficeController');

router.use(protect);

// Dashboard Stats
router.get('/dashboard-stats', authorizePermission('front_office', 'view'), getFrontOfficeDashboardStats);

// Admission Enquiries
router.get('/enquiries', authorizePermission('front_office.enquiries', 'view'), getEnquiries);
router.post('/enquiries', authorizePermission('front_office.enquiries', 'create'), createEnquiry);
router.get('/enquiries/:id', authorizePermission('front_office.enquiries', 'view'), getEnquiryById);
router.put('/enquiries/:id', authorizePermission('front_office.enquiries', 'edit'), updateEnquiry);
router.patch('/enquiries/:id', authorizePermission('front_office.enquiries', 'edit'), updateEnquiry);
router.delete('/enquiries/:id', authorizePermission('front_office.enquiries', 'delete'), deleteEnquiry);

// Visitor Book
router.get('/visitors', authorizePermission('front_office.visitors', 'view'), getVisitors);
router.post('/visitors', authorizePermission('front_office.visitors', 'create'), addVisitor);
router.get('/visitors/:id', authorizePermission('front_office.visitors', 'view'), getVisitorById);
router.put('/visitors/:id', authorizePermission('front_office.visitors', 'edit'), updateVisitor);
router.put('/visitors/:id/checkout', authorizePermission('front_office.visitors', 'edit'), checkoutVisitor);
router.delete('/visitors/:id', authorizePermission('front_office.visitors', 'delete'), deleteVisitor);

// Complaints
router.get('/complaints', authorizePermission('front_office.complaints', 'view'), getComplaints);
router.post('/complaints', authorizePermission('front_office.complaints', 'create'), addComplaint);
router.get('/complaints/:id', authorizePermission('front_office.complaints', 'view'), getComplaintById);
router.put('/complaints/:id', authorizePermission('front_office.complaints', 'edit'), updateComplaint);
router.patch('/complaints/:id', authorizePermission('front_office.complaints', 'edit'), updateComplaint);
router.delete('/complaints/:id', authorizePermission('front_office.complaints', 'delete'), deleteComplaint);

// Postal Records
router.get('/postal', authorizePermission('front_office.postal', 'view'), getPostalRecords);
router.post('/postal', authorizePermission('front_office.postal', 'create'), addPostalRecord);
router.get('/postal/:id', authorizePermission('front_office.postal', 'view'), getPostalRecordById);
router.put('/postal/:id', authorizePermission('front_office.postal', 'edit'), updatePostalRecord);
router.delete('/postal/:id', authorizePermission('front_office.postal', 'delete'), deletePostalRecord);

// Gate Passes
router.get('/gate-passes', authorizePermission('front_office.gate_pass', 'view'), getGatePasses);
router.post('/gate-passes', authorizePermission('front_office.gate_pass', 'create'), createGatePass);
router.get('/gate-passes/:id', authorizePermission('front_office.gate_pass', 'view'), getGatePassById);
router.put('/gate-passes/:id', authorizePermission('front_office.gate_pass', 'edit'), updateGatePass);
router.put('/gate-passes/:id/status', authorizePermission('front_office.gate_pass', 'approve'), updateGatePassStatus);
router.delete('/gate-passes/:id', authorizePermission('front_office.gate_pass', 'delete'), deleteGatePass);

// Campus Workers
router.get('/campus-workers', authorizePermission('front_office', 'view'), getCampusWorkers);
router.post('/campus-workers', authorizePermission('front_office', 'create'), createCampusWorker);
router.get('/campus-workers/:id', authorizePermission('front_office', 'view'), getCampusWorkerById);
router.put('/campus-workers/:id', authorizePermission('front_office', 'edit'), updateCampusWorker);
router.post('/campus-workers/:id/logs', authorizePermission('front_office', 'edit'), addCampusWorkerLog);
router.delete('/campus-workers/:id', authorizePermission('front_office', 'delete'), deleteCampusWorker);

module.exports = router;
