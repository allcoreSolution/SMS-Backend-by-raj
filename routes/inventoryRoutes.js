const express = require('express');
const router = express.Router();
const { protect, authorizePermission } = require('../middleware/authMiddleware');
const inventoryController = require('../controllers/inventoryController');

router.use(protect);

router.post('/vendors', authorizePermission('inventory.vendors', 'create'), inventoryController.addVendor);
router.post('/items', authorizePermission('inventory.items', 'create'), inventoryController.addItem);
router.post('/issue', authorizePermission('inventory.issue', 'create'), inventoryController.issueItem);

module.exports = router;