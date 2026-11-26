// controllers/roleController.js
const mongoose = require('mongoose');
const Role = require('../models/Role');
const User = require('../models/User');
const Staff = require('../models/Staff');
const {
  SUPERADMIN_PERMISSIONS,
  SCHOOL_PERMISSIONS,
  DEFAULT_SUPERADMIN_ROLES,
  DEFAULT_SCHOOL_ROLES
} = require('../utils/permissionsMaster');

/**
 * Ensures system default roles exist in the database
 */
async function ensureDefaultRoles(scope = 'school', tenantId = null) {
  try {
    if (scope === 'superadmin') {
      for (const def of DEFAULT_SUPERADMIN_ROLES) {
        const exists = await Role.findOne({ name: def.name, scope: 'superadmin' });
        if (!exists) {
          await Role.create({
            name: def.name,
            scope: 'superadmin',
            tenant: null,
            permissions: def.permissions,
            description: def.description,
            isSystem: def.isSystem || false
          });
        }
      }
    } else {
      for (const def of DEFAULT_SCHOOL_ROLES) {
        const query = { name: def.name, scope: 'school' };
        if (tenantId) query.tenant = tenantId;
        else query.tenant = null;

        const exists = await Role.findOne({ name: def.name, scope: 'school' });
        if (!exists) {
          await Role.create({
            name: def.name,
            scope: 'school',
            tenant: tenantId || null,
            permissions: def.permissions,
            description: def.description,
            isSystem: def.isSystem || false
          });
        }
      }
    }
  } catch (err) {
    console.error('Error ensuring default roles:', err.message);
  }
}

/**
 * 1. Get all roles based on scope (superadmin or school)
 */
exports.getRoles = async (req, res) => {
  try {
    const scope = (req.query.scope || (req.baseUrl.includes('superadmin') ? 'superadmin' : 'school')).toLowerCase();
    const tenantId = req.tenantId || req.user?.tenant?._id || req.user?.tenant || null;

    // Seed defaults if missing
    await ensureDefaultRoles(scope, tenantId);

    let query = { scope };
    if (scope === 'school' && tenantId) {
      query = {
        scope: 'school',
        $or: [
          { tenant: tenantId },
          { tenant: null }
        ]
      };
    }

    const roles = await Role.find(query).sort({ isSystem: -1, createdAt: 1 }).lean();

    // Attach dynamic user count for each role
    const enrichedRoles = await Promise.all(
      roles.map(async (r) => {
        let count = 0;
        try {
          if (scope === 'superadmin') {
            count = await User.countDocuments({ role: r._id });
          } else {
            const [staffCount, userCount] = await Promise.all([
              Staff.countDocuments({ role: r._id }),
              User.countDocuments({ role: r._id })
            ]);
            count = staffCount + userCount;
          }
        } catch (_) {}
        return {
          ...r,
          userCount: count,
          permissionCount: r.permissions?.includes('all') ? 'All Privileges' : (r.permissions?.length || 0)
        };
      })
    );

    res.json({
      success: true,
      count: enrichedRoles.length,
      scope,
      data: enrichedRoles
    });
  } catch (error) {
    console.error('getRoles error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * 2. Get permissions master list for UI checkbox matrix
 */
exports.getPermissionsMatrix = async (req, res) => {
  try {
    const scope = (req.query.scope || 'school').toLowerCase();
    const matrix = scope === 'superadmin' ? SUPERADMIN_PERMISSIONS : SCHOOL_PERMISSIONS;
    
    const totalCount = matrix.reduce((acc, m) => acc + (m.permissions?.length || 0), 0);

    res.json({
      success: true,
      scope,
      totalCount,
      data: matrix
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * 3. Get single role by ID
 */
exports.getRoleById = async (req, res) => {
  try {
    const role = await Role.findById(req.params.id);
    if (!role) {
      return res.status(404).json({ success: false, message: 'Role not found' });
    }
    res.json({ success: true, data: role });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * 4. Create a new custom role
 */
exports.createRole = async (req, res) => {
  try {
    const { name, permissions, description, scope } = req.body;

    if (!name || !name.trim()) {
      return res.status(400).json({ success: false, message: 'Role name is required' });
    }

    const cleanScope = (scope || 'school').toLowerCase();
    const tenantId = cleanScope === 'school' ? (req.tenantId || req.user?.tenant || null) : null;

    // Check for duplicate in the same scope & tenant
    const duplicateQuery = {
      name: { $regex: new RegExp(`^${name.trim()}$`, 'i') },
      scope: cleanScope,
      tenant: tenantId
    };
    const existing = await Role.findOne(duplicateQuery);
    if (existing) {
      return res.status(400).json({
        success: false,
        message: `A role with name "${name.trim()}" already exists in this scope.`
      });
    }

    const newRole = await Role.create({
      name: name.trim(),
      scope: cleanScope,
      tenant: tenantId,
      permissions: Array.isArray(permissions) ? permissions : [],
      description: description ? description.trim() : '',
      isSystem: false
    });

    res.status(201).json({
      success: true,
      message: `Role "${newRole.name}" created successfully`,
      data: {
        ...newRole.toObject(),
        userCount: 0,
        permissionCount: newRole.permissions.length
      }
    });
  } catch (error) {
    console.error('createRole error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * 5. Update existing role
 */
exports.updateRole = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, permissions, description } = req.body;

    const role = await Role.findById(id);
    if (!role) {
      return res.status(404).json({ success: false, message: 'Role not found' });
    }

    if (name && name.trim()) {
      // Check duplicate if name changed
      if (name.trim().toLowerCase() !== role.name.toLowerCase()) {
        const existing = await Role.findOne({
          _id: { $ne: role._id },
          name: { $regex: new RegExp(`^${name.trim()}$`, 'i') },
          scope: role.scope,
          tenant: role.tenant
        });
        if (existing) {
          return res.status(400).json({
            success: false,
            message: `A role with name "${name.trim()}" already exists.`
          });
        }
      }
      // If it's a system role, keep name unchanged or allow update with caution
      if (!role.isSystem) {
        role.name = name.trim();
      }
    }

    if (Array.isArray(permissions)) {
      role.permissions = permissions;
    }

    if (description !== undefined) {
      role.description = description ? description.trim() : '';
    }

    await role.save();

    res.json({
      success: true,
      message: `Role "${role.name}" updated successfully`,
      data: role
    });
  } catch (error) {
    console.error('updateRole error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * 6. Delete a custom role
 */
exports.deleteRole = async (req, res) => {
  try {
    const { id } = req.params;

    const role = await Role.findById(id);
    if (!role) {
      return res.status(404).json({ success: false, message: 'Role not found' });
    }

    if (role.isSystem) {
      return res.status(400).json({
        success: false,
        message: 'System Core roles cannot be deleted as they are essential to system operations.'
      });
    }

    // Check if any users or staff are using this role
    const [userCount, staffCount] = await Promise.all([
      User.countDocuments({ role: role._id }),
      Staff.countDocuments({ role: role._id })
    ]);

    const activeAssignments = userCount + staffCount;
    if (activeAssignments > 0) {
      return res.status(400).json({
        success: false,
        message: `Cannot delete role "${role.name}" because ${activeAssignments} active member(s) are currently assigned to it. Please reassign them first.`
      });
    }

    await Role.findByIdAndDelete(id);

    res.json({
      success: true,
      message: `Role "${role.name}" removed successfully`
    });
  } catch (error) {
    console.error('deleteRole error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};
