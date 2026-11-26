// routes/roleRoutes.js
const express = require('express');
const router = express.Router();
const roleController = require('../controllers/roleController');
const { optionalProtect } = require('../middleware/authMiddleware');

// Public or token-authenticated endpoints for RBAC
router.use(optionalProtect);

// Permissions Master Matrix
router.get('/permissions-matrix', roleController.getPermissionsMatrix);

// User Management by Role / Scope
router.get('/users', roleController.getRoleUsers);
router.post('/users', roleController.addRoleUser);
router.put('/users/:id', roleController.updateRoleUser);
router.delete('/users/:id', roleController.deleteRoleUser);

// Roles CRUD
router.get('/', roleController.getRoles);
router.post('/', roleController.createRole);
router.get('/:id', roleController.getRoleById);
router.put('/:id', roleController.updateRole);
router.delete('/:id', roleController.deleteRole);

module.exports = router;
