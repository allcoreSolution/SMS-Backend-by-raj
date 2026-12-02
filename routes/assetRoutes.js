const express = require('express');
const router = express.Router();
const { protect, authorizePermission } = require('../middleware/authMiddleware');
const {
  getAssetDashboardStats,
  getAssets,
  getAssetById,
  addAsset,
  updateAsset,
  deleteAsset,
  getCategories,
  addCategory,
  updateCategory,
  deleteCategory,
  getAllocations,
  issueAsset,
  returnAsset,
  getMaintenances,
  addMaintenance,
  completeMaintenance,
  getDisposals,
  disposeAsset,
  getAudits,
  addAudit
} = require('../controllers/assetController');

router.use(protect);

// 1. Dashboard Stats
router.get('/stats', authorizePermission('inventory', 'view'), getAssetDashboardStats);

// 2. Categories CRUD
router.get('/categories', authorizePermission('inventory', 'view'), getCategories);
router.post('/categories', authorizePermission('inventory.assets', 'create'), addCategory);
router.put('/categories/:id', authorizePermission('inventory.assets', 'edit'), updateCategory);
router.delete('/categories/:id', authorizePermission('inventory.assets', 'delete'), deleteCategory);

// 3. Allocations / Assignments
router.get('/allocations', authorizePermission('inventory', 'view'), getAllocations);
router.post('/issue', authorizePermission('inventory.issue', 'create'), issueAsset);
router.post('/return', authorizePermission('inventory.issue', 'edit'), returnAsset);

// 4. Maintenance Logs
router.get('/maintenances', authorizePermission('inventory', 'view'), getMaintenances);
router.post('/maintenances', authorizePermission('inventory.assets', 'create'), addMaintenance);
router.put('/maintenances/:id/complete', authorizePermission('inventory.assets', 'edit'), completeMaintenance);

// 5. Disposals
router.get('/disposals', authorizePermission('inventory', 'view'), getDisposals);
router.post('/disposals', authorizePermission('inventory.assets', 'edit'), disposeAsset);

// 6. Audits
router.get('/audits', authorizePermission('inventory', 'view'), getAudits);
router.post('/audits', authorizePermission('inventory.assets', 'create'), addAudit);

// 7. Assets Register CRUD
router.get('/', authorizePermission('inventory', 'view'), getAssets);
router.get('/:id', authorizePermission('inventory', 'view'), getAssetById);
router.post('/', authorizePermission('inventory.assets', 'create'), addAsset);
router.put('/:id', authorizePermission('inventory.assets', 'edit'), updateAsset);
router.delete('/:id', authorizePermission('inventory.assets', 'delete'), deleteAsset);

module.exports = router;
