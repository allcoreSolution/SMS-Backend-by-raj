const express = require('express');
const router = express.Router();
const { 
  addBranch, 
  getBranches, 
  updateBranch, 
  deleteBranch, 
  getBranchDashboardStats,
  getBranchCollections,
  getBranchFinances,
  getBranchAttendanceTrends,
  getBranchCommunications,
  getBranchLoginLogs,
  getBranchTemplates
} = require('../controllers/branchController');
const { protect, authorizeBranchOrSuperAdmin } = require('../middleware/authMiddleware');

router.use(protect, authorizeBranchOrSuperAdmin);

router.get('/dashboard-stats', getBranchDashboardStats);
router.get('/collections', getBranchCollections);
router.get('/finances', getBranchFinances);
router.get('/attendance-trends', getBranchAttendanceTrends);
router.get('/communications', getBranchCommunications);
router.get('/login-logs', getBranchLoginLogs);
router.get('/templates', getBranchTemplates);

router.post('/', addBranch);
router.get('/', getBranches);
router.put('/:id', updateBranch);
router.delete('/:id', deleteBranch);

module.exports = router;


