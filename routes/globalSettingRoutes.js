const express = require('express');
const router = express.Router();
const { protect, authorizePermission } = require('../middleware/authMiddleware');
const globalSettingController = require('../controllers/globalSettingController');
const { upload } = require('../middleware/uploadMiddleware');

router.use(protect);

// General settings list & utilities (read allowed for authenticated branding; write restricted to settings permission)
router.get('/', globalSettingController.getAllSettings);
router.post('/upload', authorizePermission('settings', 'edit'), upload.single('file'), globalSettingController.uploadFile);
router.post('/test-smtp', authorizePermission('settings', 'manage'), globalSettingController.testSmtp);

// Subscription & Billing Routes
router.get('/subscription/current', authorizePermission(['settings.view', 'billing.view']), globalSettingController.getCurrentSubscription);
router.get('/subscription/plans', globalSettingController.getSubscriptionPlans);
router.post('/subscription/upgrade', authorizePermission('settings', 'manage'), globalSettingController.upgradeSubscription);
router.get('/subscription/history', authorizePermission(['settings.view', 'billing.view']), globalSettingController.getSubscriptionHistory);

// Audit Trail Routes
router.get('/audit-trail/list', authorizePermission(['settings.backup.manage', 'settings.view']), globalSettingController.getAuditTrail);

// Dynamic Key-based Settings (Profile, Gateways, System Prefixes, Notifications)
router.get('/:key', globalSettingController.getSetting);
router.put('/:key', authorizePermission('settings', 'edit'), globalSettingController.saveSetting);

module.exports = router;
