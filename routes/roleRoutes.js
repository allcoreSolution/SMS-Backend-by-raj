// routes/roleRoutes.js
const express = require('express');
const router = express.Router();
const roleController = require('../controllers/roleController');
const { protect, checkPermission } = require('../middleware/authMiddleware');

// All RBAC endpoints strictly require authentication
router.use(protect);

const canViewRoles = checkPermission(
  'settings.roles.manage', 'team.roles.manage', 'roles.manage', 'manage_roles',
  'roles.view', 'team.view', 'settings', 'team', 'hr.staff.manage', 'hr'
);
const canManageRoles = checkPermission(
  'settings.roles.manage', 'team.roles.manage', 'roles.manage', 'manage_roles', 'team', 'settings'
);

// Permissions Master Matrix
router.get('/permissions-matrix', canViewRoles, roleController.getPermissionsMatrix);

// User Management by Role / Scope
router.get('/users', canViewRoles, roleController.getRoleUsers);
router.post('/users', canManageRoles, roleController.addRoleUser);
router.put('/users/:id', canManageRoles, roleController.updateRoleUser);
router.delete('/users/:id', canManageRoles, roleController.deleteRoleUser);

// Roles CRUD
router.get('/', canViewRoles, roleController.getRoles);
router.post('/', canManageRoles, roleController.createRole);
router.get('/:id', canViewRoles, roleController.getRoleById);
router.put('/:id', canManageRoles, roleController.updateRole);
router.delete('/:id', canManageRoles, roleController.deleteRole);

module.exports = router;
