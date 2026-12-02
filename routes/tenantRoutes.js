const express = require('express');
const router = express.Router();
const tenantController = require('../controllers/tenantController');
const superAdminController = require('../controllers/superAdminController');
const { protect, authorizeSuperAdmin } = require('../middleware/authMiddleware');

router.get('/list', protect, tenantController.getTenants);

router.post('/register', protect, authorizeSuperAdmin, tenantController.registerTenant);
router.post('/create-school-advanced', protect, authorizeSuperAdmin, superAdminController.createSchoolAdvanced);

// Newly added SuperAdmin specific routes (MUST BE ABOVE /:id)
router.get('/stats', protect, authorizeSuperAdmin, tenantController.getDashboardStats);
router.put('/wallet/recharge', protect, authorizeSuperAdmin, tenantController.rechargeWallet);
router.get('/tickets', protect, authorizeSuperAdmin, tenantController.getAllTickets);
router.get('/expiries/check', protect, authorizeSuperAdmin, tenantController.checkExpiriesAndRemind);
router.post('/expiries/check', protect, authorizeSuperAdmin, tenantController.checkExpiriesAndRemind);

router.get('/:id/export', protect, authorizeSuperAdmin, tenantController.exportTenantData);
router.post('/:id/impersonate', protect, authorizeSuperAdmin, tenantController.impersonateTenant);
router.post('/:id/send-reminder', protect, authorizeSuperAdmin, tenantController.sendManualReminder);

router.get('/:id', protect, tenantController.getTenantById);
router.put('/:id', protect, authorizeSuperAdmin, tenantController.updateTenant);
router.delete('/:id', protect, authorizeSuperAdmin, tenantController.deleteTenant);
router.put('/:id/suspend', protect, authorizeSuperAdmin, tenantController.suspendTenant);

module.exports = router;