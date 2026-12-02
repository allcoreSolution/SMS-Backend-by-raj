const express = require('express');
const router = express.Router();
const superAdminController = require('../controllers/superAdminController');
const templateController = require('../controllers/templateController');
const landingPageController = require('../controllers/landingPageController');
const { protect, authorizeSuperAdmin } = require('../middleware/authMiddleware');

// Protect ALL SuperAdmin routes against unauthorized / campus-level access
router.use(protect, authorizeSuperAdmin);

// Landing Page Visual Builder & Presets (Multischool Parity)
router.get('/landing-page/sections', landingPageController.getSections);
router.post('/landing-page/sections', landingPageController.createSection);
router.put('/landing-page/sections/reorder', landingPageController.reorderSections);
router.put('/landing-page/sections/:id', landingPageController.updateSection);
router.delete('/landing-page/sections/:id', landingPageController.deleteSection);
router.post('/landing-page/toggle-status', landingPageController.toggleLandingStatus);
router.post('/landing-page/apply-preset', landingPageController.applyPreset);

// Landing Page Full HTML Templates (Multischool Parity)
router.get('/landing-page/templates', landingPageController.getHtmlTemplates);
router.get('/landing-page/templates/:id', landingPageController.getHtmlTemplateById);
router.post('/landing-page/templates', landingPageController.createHtmlTemplate);
router.put('/landing-page/templates/:id', landingPageController.updateHtmlTemplate);
router.delete('/landing-page/templates/:id', landingPageController.deleteHtmlTemplate);
router.post('/landing-page/templates/switch-mode', landingPageController.switchLandingMode);
router.post('/landing-page/templates/:id/activate', landingPageController.activateHtmlTemplate);
router.post('/landing-page/templates/import', landingPageController.importBundledTemplate);

// Ready Templates (Multischool Parity)
router.get('/templates', templateController.getAllTemplates);
router.get('/templates/:id', templateController.getTemplateById);
router.post('/templates', templateController.createTemplate);
router.put('/templates/:id', templateController.updateTemplate);
router.delete('/templates/:id', templateController.deleteTemplate);
router.post('/templates/:id/clone', templateController.cloneTemplate);

// Analytics
router.get('/dashboard-analytics', superAdminController.getDashboardAnalytics);

// Team CRUD
router.get('/team', superAdminController.getTeamMembers);
router.post('/team', superAdminController.addTeamMember);
router.put('/team/:id', superAdminController.updateTeamMember);      // ADD
router.delete('/team/:id', superAdminController.deleteTeamMember);  // ADD

// Comms
router.get('/comms/rate-cards', superAdminController.getRateCards);
router.put('/comms/rate-cards', superAdminController.updateRateCards);

// Website
router.get('/website/templates', superAdminController.getWebsiteTemplates);

// 1. 1-Click School Impersonation
router.post('/impersonate/:tenantId', superAdminController.impersonateTenant);

// 2. Real-Time Telemetry & Health Metrics
router.get('/telemetry', superAdminController.getTelemetry);

// 3. Tamper-Proof Platform Audit Logs
router.get('/audit-logs', superAdminController.getAuditLogs);
router.post('/audit-logs', superAdminController.createAuditLog);

// 4. Global Broadcast Announcements
router.get('/broadcast-announcements', superAdminController.getBroadcastAnnouncements);
router.post('/broadcast-announcements', superAdminController.createBroadcastAnnouncement);
router.patch('/broadcast-announcements/:id/toggle', superAdminController.toggleBroadcastAnnouncement);
router.delete('/broadcast-announcements/:id', superAdminController.deleteBroadcastAnnouncement);

// 5. Automated Suspension with Grace Period
router.post('/tenant/:tenantId/suspend-grace', superAdminController.suspendTenantWithGrace);

// 6. GST Tax Invoice Generation
router.post('/generate-tax-invoice', superAdminController.generateTaxInvoice);

// 7. Security Credentials Reset
router.post('/tenant/:tenantId/security-reset', superAdminController.securityResetTenant);

// 8. Tenant Backup Snapshot Export & Management
router.get('/tenant/:tenantId/backup', superAdminController.getTenantBackup);
router.get('/tenant/:tenantId/backups', superAdminController.getTenantBackupsList);
router.post('/tenant/:tenantId/backups', superAdminController.createTenantBackupSnapshot);

// 9. Tenant Analytics
router.get('/tenant/:tenantId/analytics', superAdminController.getTenantAnalytics);

// 10. Tenant Data Explorer
router.get('/tenant/:tenantId/explorer', superAdminController.getTenantExplorerData);

// 11. Tenant Billing Profile & Payment Recording
router.get('/tenant/:tenantId/billing-profile', superAdminController.getTenantBillingProfile);
router.post('/tenant/:tenantId/billing-payment', superAdminController.recordTenantBillingPayment);

// 12. Full Settings & Module Overrides
router.get('/tenant/:tenantId/settings-full', superAdminController.getTenantSettingsFull);
router.put('/tenant/:tenantId/settings-full', superAdminController.updateTenantSettingsFull);

// 13. Advanced School Onboarding with Templates & Billing Mode
router.post('/create-school-advanced', superAdminController.createSchoolAdvanced);

module.exports = router;
