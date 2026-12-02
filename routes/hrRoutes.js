const express = require('express');
const router = express.Router();
const { protect, authorizePermission } = require('../middleware/authMiddleware');
const {
  getHRDashboardStats,
  // Departments
  getDepartments, createDepartment, updateDepartment, deleteDepartment,
  // Designations
  getDesignations, createDesignation, updateDesignation, deleteDesignation,
  // Leave Types
  getLeaveTypes, createLeaveType, updateLeaveType, deleteLeaveType,
  // Leaves
  getLeaves, applyLeave, approveLeave, rejectLeave,
  // Salary Templates
  getSalaryTemplates, createSalaryTemplate, updateSalaryTemplate, deleteSalaryTemplate,
  // Staff Salary
  getStaffSalary, setStaffSalary,
  // Loans
  getStaffLoans, createStaffLoan, updateLoanStatus, deleteStaffLoan,
  // Appraisals
  getAppraisalCycles, createAppraisalCycle,
  getAppraisalCriteria, createAppraisalCriterion,
  getAppraisals, createAppraisal
} = require('../controllers/hrController');

router.use(protect);

// Dashboard Stats
router.get('/dashboard-stats', authorizePermission('hr', 'view'), getHRDashboardStats);

// Departments
router.get('/departments', authorizePermission('hr', 'view'), getDepartments);
router.post('/departments', authorizePermission('hr', 'create'), createDepartment);
router.put('/departments/:id', authorizePermission('hr', 'edit'), updateDepartment);
router.delete('/departments/:id', authorizePermission('hr', 'delete'), deleteDepartment);

// Designations
router.get('/designations', authorizePermission('hr', 'view'), getDesignations);
router.post('/designations', authorizePermission('hr', 'create'), createDesignation);
router.put('/designations/:id', authorizePermission('hr', 'edit'), updateDesignation);
router.delete('/designations/:id', authorizePermission('hr', 'delete'), deleteDesignation);

// Leave Types
router.get('/leave-types', getLeaveTypes);
router.get('/leaves/types', getLeaveTypes);
router.post('/leave-types', authorizePermission('hr', 'create'), createLeaveType);
router.post('/leaves/types', authorizePermission('hr', 'create'), createLeaveType);
router.put('/leave-types/:id', authorizePermission('hr', 'edit'), updateLeaveType);
router.delete('/leave-types/:id', authorizePermission('hr', 'delete'), deleteLeaveType);
router.delete('/leaves/types/:id', authorizePermission('hr', 'delete'), deleteLeaveType);

// Leaves (controller scopes non-HR users to their own leaves cleanly)
router.get('/leaves', getLeaves);
router.post('/leaves', applyLeave);
router.patch('/leaves/:id/approve', authorizePermission(['hr.approve', 'hr.edit', 'leaves.approve']), approveLeave);
router.put('/leaves/:id/approve', authorizePermission(['hr.approve', 'hr.edit', 'leaves.approve']), approveLeave);
router.patch('/leaves/:id/reject', authorizePermission(['hr.approve', 'hr.edit', 'leaves.approve']), rejectLeave);
router.put('/leaves/:id/reject', authorizePermission(['hr.approve', 'hr.edit', 'leaves.approve']), rejectLeave);
router.patch('/leaves/:id/status', authorizePermission(['hr.approve', 'hr.edit', 'leaves.approve']), approveLeave);

// Salary Templates
router.get('/salary-templates', authorizePermission(['hr.view', 'payroll.view', 'payroll.manage']), getSalaryTemplates);
router.post('/salary-templates', authorizePermission(['hr.create', 'payroll.manage']), createSalaryTemplate);
router.put('/salary-templates/:id', authorizePermission(['hr.edit', 'payroll.manage']), updateSalaryTemplate);
router.delete('/salary-templates/:id', authorizePermission(['hr.delete', 'payroll.manage']), deleteSalaryTemplate);

// Staff Salary Config
router.get('/salary/staff/:staffId', authorizePermission(['hr.view', 'payroll.view', 'payroll.manage']), getStaffSalary);
router.post('/salary/staff/:staffId', authorizePermission(['hr.edit', 'payroll.manage']), setStaffSalary);

// Staff Loans (controller scopes non-HR users to their own loans)
router.get('/loans', getStaffLoans);
router.post('/loans', authorizePermission(['hr.create', 'payroll.manage', 'payroll.view']), createStaffLoan);
router.patch('/loans/:id/status', authorizePermission(['hr.approve', 'hr.edit', 'payroll.manage']), updateLoanStatus);
router.put('/loans/:id/status', authorizePermission(['hr.approve', 'hr.edit', 'payroll.manage']), updateLoanStatus);
router.delete('/loans/:id', authorizePermission(['hr.delete', 'payroll.manage']), deleteStaffLoan);

// Appraisals
router.get('/appraisals/cycles', authorizePermission('hr', 'view'), getAppraisalCycles);
router.post('/appraisals/cycles', authorizePermission('hr', 'create'), createAppraisalCycle);
router.get('/appraisals/criteria', authorizePermission('hr', 'view'), getAppraisalCriteria);
router.post('/appraisals/criteria', authorizePermission('hr', 'create'), createAppraisalCriterion);
router.get('/appraisals/list', authorizePermission('hr', 'view'), getAppraisals);
router.post('/appraisals/list', authorizePermission('hr', 'create'), createAppraisal);

module.exports = router;
