const express = require('express');
const router = express.Router();
const tenantController = require('../controllers/tenantController');
const superAdminController = require('../controllers/superAdminController');

router.post('/register', tenantController.registerTenant);
router.post('/create-school-advanced', superAdminController.createSchoolAdvanced);
router.get('/list', tenantController.getTenants);

// Newly added SuperAdmin specific routes (MUST BE ABOVE /:id)
router.get('/stats', tenantController.getDashboardStats);
router.put('/wallet/recharge', tenantController.rechargeWallet);
router.get('/tickets', tenantController.getAllTickets);
router.get('/expiries/check', tenantController.checkExpiriesAndRemind);
router.post('/expiries/check', tenantController.checkExpiriesAndRemind);

router.get('/:id/export', tenantController.exportTenantData);
router.post('/:id/impersonate', tenantController.impersonateTenant);
router.post('/:id/send-reminder', tenantController.sendManualReminder);

router.get('/:id', tenantController.getTenantById);
router.put('/:id', tenantController.updateTenant);
router.delete('/:id', tenantController.deleteTenant);
router.put('/:id/suspend', tenantController.suspendTenant);

module.exports = router;