const express = require('express');
const router = express.Router();
const { protect, authorizePermission } = require('../middleware/authMiddleware');
const { generatePayslip, getPayslips, updatePayslip, deletePayslip } = require('../controllers/payrollController');

router.use(protect);

router.post('/generate', authorizePermission(['hr.payroll.manage', 'payroll.manage', 'hr.create']), generatePayslip);
router.get('/', authorizePermission(['hr.payroll.manage', 'payroll.view', 'hr.view']), getPayslips);
router.put('/:id', authorizePermission(['hr.payroll.manage', 'payroll.manage', 'hr.edit']), updatePayslip);
router.delete('/:id', authorizePermission(['hr.payroll.manage', 'payroll.manage', 'hr.delete']), deletePayslip);

module.exports = router;
