// controllers/roleController.js
const mongoose = require('mongoose');
const Role = require('../models/Role');
const User = require('../models/User');
const Staff = require('../models/Staff');
const { isGlobalSuperAdmin, isFullAdmin } = require('../utils/permissionUtils');
const {
  SUPERADMIN_PERMISSIONS,
  SCHOOL_PERMISSIONS,
  DEFAULT_SUPERADMIN_ROLES,
  DEFAULT_SCHOOL_ROLES,
  DEFAULT_BRANCH_ROLES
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
    } else if (scope === 'branch') {
      for (const def of (DEFAULT_BRANCH_ROLES || [])) {
        const exists = await Role.findOne({ name: def.name, scope: 'branch' });
        if (!exists) {
          await Role.create({
            name: def.name,
            scope: 'branch',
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
 * Safe role finder by ObjectId or Name / Slug
 */
async function findRoleSafely(idOrName, scope = null, tenantId = null) {
  if (!idOrName) return null;
  if (mongoose.Types.ObjectId.isValid(idOrName)) {
    const role = await Role.findById(idOrName);
    if (role) return role;
  }
  const clean = String(idOrName).replace(/^(role|usr)[_-]/i, '').replace(/[-_]/g, ' ').trim();
  const query = {
    $or: [
      { name: new RegExp(`^${idOrName}$`, 'i') },
      { name: new RegExp(`^${clean}$`, 'i') },
      { name: new RegExp(clean, 'i') }
    ]
  };
  if (scope) query.scope = scope;
  if (tenantId) query.tenant = tenantId;
  return await Role.findOne(query);
}

/**
 * Safe user finder by ObjectId or Email / Username
 */
async function findUserSafely(idOrEmail) {
  if (!idOrEmail) return null;
  if (mongoose.Types.ObjectId.isValid(idOrEmail)) {
    const u = await User.findById(idOrEmail);
    if (u) return u;
  }
  return await User.findOne({
    $or: [
      { email: String(idOrEmail).toLowerCase().trim() },
      { username: String(idOrEmail).trim() }
    ]
  });
}

/**
 * 1. Get all roles based on scope (superadmin, school, or branch)
 */
exports.getRoles = async (req, res) => {
  try {
    const scope = (req.query.scope || (req.baseUrl.includes('superadmin') ? 'superadmin' : 'school')).toLowerCase();
    const isSuper = isGlobalSuperAdmin(req.user);

    if (scope === 'superadmin' && !isSuper) {
      return res.status(403).json({
        success: false,
        message: 'Forbidden: Only SuperAdmin can view SuperAdmin roles.'
      });
    }

    const userTenant = req.user?.tenant?._id || req.user?.tenant || null;
    const tenantId = (!isSuper && userTenant)
      ? userTenant
      : (req.tenantId || userTenant || null);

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
    if (scope === 'superadmin' && !isGlobalSuperAdmin(req.user)) {
      return res.status(403).json({
        success: false,
        message: 'Forbidden: Only SuperAdmin can inspect SuperAdmin permission matrix.'
      });
    }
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
    const role = await findRoleSafely(req.params.id);
    if (!role) {
      return res.status(404).json({ success: false, message: 'Role not found' });
    }
    const isSuper = isGlobalSuperAdmin(req.user);
    if (role.scope === 'superadmin' && !isSuper) {
      return res.status(403).json({ success: false, message: 'Forbidden: Cannot access SuperAdmin role.' });
    }
    const userTenant = req.user?.tenant?._id || req.user?.tenant || null;
    if (!isSuper && userTenant && role.tenant && String(role.tenant) !== String(userTenant)) {
      return res.status(403).json({ success: false, message: 'Forbidden: Role belongs to another school.' });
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
    if (cleanScope === 'superadmin' && !isGlobalSuperAdmin(req.user) && req.userScope !== 'superadmin') {
      return res.status(403).json({ success: false, message: 'Forbidden: Only SuperAdmin team can create global roles.' });
    }
    const sanitizedPerms = Array.isArray(permissions) ? permissions : [];
    if ((sanitizedPerms.includes('*') || sanitizedPerms.includes('all')) && !isFullAdmin(req.user)) {
      return res.status(403).json({ success: false, message: 'Forbidden: Only Admin/SuperAdmin can grant wildcard privileges.' });
    }
    const tenantId = cleanScope === 'school' ? (req.tenantId || req.user?.tenant?._id || req.user?.tenant || null) : null;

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
      permissions: sanitizedPerms,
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
    const { name, permissions, description, scope } = req.body;

    let role = await findRoleSafely(id, scope);
    if (!role) {
      const targetScope = (scope || 'school').toLowerCase();
      if (targetScope === 'superadmin' && !isGlobalSuperAdmin(req.user) && req.userScope !== 'superadmin') {
        return res.status(403).json({ success: false, message: 'Forbidden: Only SuperAdmin team can create global roles.' });
      }
      // Auto-create role if updating a newly created or default custom role
      role = await Role.create({
        name: (name && name.trim()) || String(id),
        scope: targetScope,
        tenant: targetScope === 'school' ? (req.tenantId || req.user?.tenant?._id || req.user?.tenant || null) : null,
        permissions: Array.isArray(permissions) ? permissions : [],
        description: description ? description.trim() : '',
        isSystem: false
      });

      return res.json({
        success: true,
        message: `Role "${role.name}" created and updated successfully`,
        data: role
      });
    }

    // Scope & tenant isolation checks
    if (role.scope === 'superadmin' && !isGlobalSuperAdmin(req.user) && req.userScope !== 'superadmin') {
      return res.status(403).json({ success: false, message: 'Forbidden: Cannot modify SuperAdmin roles.' });
    }
    if (req.tenantId && role.tenant && String(role.tenant) !== String(req.tenantId) && !isGlobalSuperAdmin(req.user)) {
      return res.status(403).json({ success: false, message: 'Forbidden: Cannot modify role belonging to another school tenant.' });
    }
    if (Array.isArray(permissions) && (permissions.includes('*') || permissions.includes('all')) && !isFullAdmin(req.user)) {
      return res.status(403).json({ success: false, message: 'Forbidden: Cannot grant wildcard privileges.' });
    }

    if (name && name.trim() && !role.isSystem) {
      // Check duplicate name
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
      role.name = name.trim();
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

    const role = await findRoleSafely(id);
    if (!role) {
      return res.json({ success: true, message: 'Role deleted' });
    }

    const isSuper = isGlobalSuperAdmin(req.user);
    if (role.scope === 'superadmin' && !isSuper) {
      return res.status(403).json({ success: false, message: 'Forbidden: Only SuperAdmin can delete SuperAdmin roles.' });
    }
    const userTenant = req.user?.tenant?._id || req.user?.tenant || null;
    if (!isSuper && userTenant && role.tenant && String(role.tenant) !== String(userTenant)) {
      return res.status(403).json({ success: false, message: 'Forbidden: Cannot delete a role belonging to another school.' });
    }
    if (!isSuper && !role.tenant) {
      return res.status(403).json({ success: false, message: 'Forbidden: Global template roles can only be modified or deleted by SuperAdmin.' });
    }

    if (role.isSystem) {
      return res.status(400).json({
        success: false,
        message: 'System Core roles cannot be deleted as they are essential to system operations.'
      });
    }

    // Unassign users or staff from this role safely so deletion doesn't leave dangling broken refs
    await Promise.allSettled([
      User.updateMany({ role: role._id }, { $set: { role: null } }),
      Staff.updateMany({ role: role._id }, { $set: { role: null } })
    ]);

    await Role.findByIdAndDelete(role._id);

    res.json({
      success: true,
      message: `Role "${role.name}" removed successfully`
    });
  } catch (error) {
    console.error('deleteRole error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * 7. Get users assigned to roles (or filtered by roleId / scope)
 */
exports.getRoleUsers = async (req, res) => {
  try {
    const scope = (req.query.scope || (req.baseUrl.includes('superadmin') ? 'superadmin' : 'school')).toLowerCase();
    const isSuper = isGlobalSuperAdmin(req.user);
    if (scope === 'superadmin' && !isSuper) {
      return res.status(403).json({
        success: false,
        message: 'Forbidden: Only SuperAdmin can view SuperAdmin users.'
      });
    }

    const { roleId, search } = req.query;
    const userTenant = req.user?.tenant?._id || req.user?.tenant || null;
    const tenantId = (!isSuper && userTenant)
      ? userTenant
      : (req.tenantId || userTenant || null);

    const conditions = [];
    if (scope === 'superadmin') {
      const superRoles = await Role.find({ scope: 'superadmin' });
      const superRoleIds = superRoles.map((r) => r._id);
      conditions.push({
        $or: [
          { role: { $in: superRoleIds } },
          { tenant: null }
        ]
      });
    } else if (tenantId) {
      conditions.push({ tenant: tenantId });
    }

    if (roleId) {
      if (mongoose.Types.ObjectId.isValid(roleId)) {
        conditions.push({ role: roleId });
      } else {
        const found = await findRoleSafely(roleId, scope);
        if (found) conditions.push({ role: found._id });
      }
    }

    if (search && search.trim()) {
      const s = search.trim();
      conditions.push({
        $or: [
          { username: { $regex: s, $options: 'i' } },
          { email: { $regex: s, $options: 'i' } },
          { firstName: { $regex: s, $options: 'i' } },
          { lastName: { $regex: s, $options: 'i' } }
        ]
      });
    }

    const query = conditions.length > 0 ? { $and: conditions } : {};

    const users = await User.find(query)
      .select('-password')
      .populate('role')
      .sort({ createdAt: -1 })
      .lean();

    const formatted = users.map((u) => ({
      _id: u._id,
      name: `${u.firstName || ''} ${u.lastName || ''}`.trim() || u.username || u.email,
      username: u.username,
      email: u.email,
      phone: u.phone || '',
      role: (u.role && u.role.name) || 'Staff',
      roleId: u.role ? u.role._id : null,
      permissions: u.role?.permissions || [],
      designation: u.designation || (u.role && u.role.name) || 'User',
      department: u.department || 'General',
      status: u.isActive === false ? 'Inactive' : 'Active',
      createdAt: u.createdAt
    }));

    res.json({
      success: true,
      count: formatted.length,
      scope,
      data: formatted
    });
  } catch (error) {
    console.error('getRoleUsers error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * 8. Add a new user with role assignment
 */
exports.addRoleUser = async (req, res) => {
  try {
    const { name, email, username, password, phone, roleId, roleName, designation, department, status, scope } = req.body;

    if (!email || !email.trim()) {
      return res.status(400).json({ success: false, message: 'Email address is required' });
    }
    if (!name || !name.trim()) {
      return res.status(400).json({ success: false, message: 'Full Name is required' });
    }

    const cleanEmail = email.toLowerCase().trim();
    let existingUser = await User.findOne({ email: cleanEmail });

    const cleanScope = (scope || (req.baseUrl.includes('superadmin') ? 'superadmin' : 'school')).toLowerCase();
    const tenantId = cleanScope === 'school' ? (req.tenantId || req.user?.tenant || null) : null;

    // Resolve Role
    let assignedRole = null;
    if (roleId) {
      assignedRole = await findRoleSafely(roleId, cleanScope, tenantId);
    }
    if (!assignedRole && roleName) {
      assignedRole = await Role.findOne({
        name: { $regex: new RegExp(`^${roleName.trim()}$`, 'i') },
        scope: cleanScope
      });
    }
    if (!assignedRole) {
      assignedRole = await Role.findOne({ scope: cleanScope });
    }

    if (!assignedRole) {
      return res.status(400).json({ success: false, message: 'No valid role found. Please select a role.' });
    }

    const nameParts = name.trim().split(' ');
    const firstName = nameParts[0] || '';
    const lastName = nameParts.slice(1).join(' ') || '';

    // If user already exists, update their role assignment and keep linked Staff record synced
    if (existingUser) {
      existingUser.role = assignedRole._id;
      if (designation) existingUser.designation = designation;
      if (department) existingUser.department = department;
      if (status) existingUser.isActive = status !== 'Inactive';
      if (phone) existingUser.phone = phone;
      await existingUser.save();

      await Staff.updateOne(
        { email: cleanEmail },
        {
          $set: {
            role: assignedRole._id,
            ...(designation ? { designation } : {}),
            ...(department ? { department } : {}),
            ...(phone ? { phone } : {})
          }
        }
      ).catch(() => {});

      return res.json({
        success: true,
        message: `Existing user "${name}" updated and assigned to role "${assignedRole.name}"`,
        data: {
          _id: existingUser._id,
          name: `${existingUser.firstName || ''} ${existingUser.lastName || ''}`.trim() || existingUser.username,
          username: existingUser.username,
          email: existingUser.email,
          phone: existingUser.phone,
          role: assignedRole.name,
          roleId: assignedRole._id,
          status: existingUser.isActive ? 'Active' : 'Inactive',
          designation: existingUser.designation,
          department: existingUser.department,
          createdAt: existingUser.createdAt
        }
      });
    }

    // Generate unique username
    let finalUsername = (username && username.trim()) || '';
    if (!finalUsername) {
      const base = name.trim().replace(/\s+/g, '_').toLowerCase();
      finalUsername = `${base}_${Date.now().toString().slice(-4)}`;
    }
    const usernameTaken = await User.findOne({ username: finalUsername });
    if (usernameTaken) {
      finalUsername = `${finalUsername}_${Date.now().toString().slice(-3)}`;
    }

    const newUser = await User.create({
      username: finalUsername,
      email: cleanEmail,
      password: password || 'admin@123',
      role: assignedRole._id,
      tenant: tenantId,
      firstName,
      lastName,
      phone: phone || '',
      designation: designation || assignedRole.name,
      department: department || (cleanScope === 'superadmin' ? 'Platform Operations' : 'General Administration'),
      isActive: status !== 'Inactive'
    });

    res.status(201).json({
      success: true,
      message: `User "${firstName} ${lastName}".trim() added successfully with role "${assignedRole.name}"`,
      data: {
        _id: newUser._id,
        name: `${newUser.firstName} ${newUser.lastName}`.trim() || newUser.username,
        username: newUser.username,
        email: newUser.email,
        phone: newUser.phone,
        role: assignedRole.name,
        roleId: assignedRole._id,
        status: newUser.isActive ? 'Active' : 'Inactive',
        designation: newUser.designation,
        department: newUser.department,
        createdAt: newUser.createdAt
      }
    });
  } catch (error) {
    console.error('addRoleUser error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * 9. Update existing role user
 */
exports.updateRoleUser = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, email, phone, roleId, roleName, designation, department, status, password } = req.body;

    const user = await findUserSafely(id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    // Tenant isolation & anti-self-escalation checks
    if ((roleId || roleName) && req.userId && String(user._id) === String(req.userId)) {
      return res.status(403).json({ success: false, message: 'Forbidden: You cannot modify your own role.' });
    }
    if (!isGlobalSuperAdmin(req.user)) {
      if (req.tenantId && user.tenant && String(user.tenant) !== String(req.tenantId)) {
        return res.status(403).json({ success: false, message: 'Forbidden: Cannot modify user from another school tenant.' });
      }
    }

    if (name && name.trim()) {
      const parts = name.trim().split(' ');
      user.firstName = parts[0] || '';
      user.lastName = parts.slice(1).join(' ') || '';
    }

    if (email && email.trim()) {
      user.email = email.toLowerCase().trim();
    }
    if (phone !== undefined) user.phone = phone;
    if (designation !== undefined) user.designation = designation;
    if (department !== undefined) user.department = department;
    if (typeof status === 'string') {
      user.isActive = status !== 'Inactive';
    }
    if (password && password.trim()) {
      user.password = password.trim();
    }

    // Role update
    let assignedRoleId = null;
    if (roleId) {
      const targetRole = await findRoleSafely(roleId);
      if (targetRole) {
        if (targetRole.scope === 'superadmin' && !isGlobalSuperAdmin(req.user) && req.userScope !== 'superadmin') {
          return res.status(403).json({ success: false, message: 'Forbidden: Cannot assign SuperAdmin role.' });
        }
        if (!isGlobalSuperAdmin(req.user) && req.tenantId && targetRole.tenant && String(targetRole.tenant) !== String(req.tenantId)) {
          return res.status(403).json({ success: false, message: 'Forbidden: Cannot assign role from another school tenant.' });
        }
        user.role = targetRole._id;
        assignedRoleId = targetRole._id;
      }
    } else if (roleName) {
      const roleDoc = await Role.findOne({
        name: { $regex: new RegExp(`^${roleName.trim()}$`, 'i') }
      });
      if (roleDoc) {
        if (roleDoc.scope === 'superadmin' && !isGlobalSuperAdmin(req.user) && req.userScope !== 'superadmin') {
          return res.status(403).json({ success: false, message: 'Forbidden: Cannot assign SuperAdmin role.' });
        }
        if (!isGlobalSuperAdmin(req.user) && req.tenantId && roleDoc.tenant && String(roleDoc.tenant) !== String(req.tenantId)) {
          return res.status(403).json({ success: false, message: 'Forbidden: Cannot assign role from another school tenant.' });
        }
        user.role = roleDoc._id;
        assignedRoleId = roleDoc._id;
      }
    }

    await user.save();
    const populated = await User.findById(user._id).populate('role');

    // Sync role/details onto linked Staff profile so login & directories stay aligned
    if (populated.email) {
      const staffUpdate = {};
      if (assignedRoleId) staffUpdate.role = assignedRoleId;
      if (designation !== undefined) staffUpdate.designation = designation;
      if (department !== undefined) staffUpdate.department = department;
      if (phone !== undefined) staffUpdate.phone = phone;
      if (Object.keys(staffUpdate).length > 0) {
        await Staff.updateOne({ email: populated.email.toLowerCase() }, { $set: staffUpdate }).catch(() => {});
      }
    }

    res.json({
      success: true,
      message: 'User details updated successfully',
      data: {
        _id: populated._id,
        name: `${populated.firstName || ''} ${populated.lastName || ''}`.trim() || populated.username,
        username: populated.username,
        email: populated.email,
        phone: populated.phone || '',
        role: (populated.role && populated.role.name) || 'Staff',
        roleId: populated.role ? populated.role._id : null,
        status: populated.isActive ? 'Active' : 'Inactive',
        designation: populated.designation,
        department: populated.department,
      }
    });
  } catch (error) {
    console.error('updateRoleUser error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * 10. Delete a user
 */
exports.deleteRoleUser = async (req, res) => {
  try {
    const { id } = req.params;

    if (req.user && String(req.user._id) === String(id)) {
      return res.status(400).json({ success: false, message: 'You cannot delete your own active account.' });
    }

    const user = await findUserSafely(id);
    if (!user) {
      return res.json({ success: true, message: 'User account removed.' });
    }

    const isSuper = isGlobalSuperAdmin(req.user);
    const requesterTenant = req.user?.tenant?._id || req.user?.tenant || null;
    if (!isSuper) {
      if (!user.tenant || (requesterTenant && String(user.tenant) !== String(requesterTenant))) {
        return res.status(403).json({
          success: false,
          message: 'Forbidden: Cannot delete a user outside your school.'
        });
      }
      const populatedTarget = await User.findById(user._id).populate('role');
      if (populatedTarget?.role?.scope === 'superadmin') {
        return res.status(403).json({
          success: false,
          message: 'Forbidden: Only SuperAdmin can delete SuperAdmin accounts.'
        });
      }
    }

    await User.findByIdAndDelete(user._id);

    res.json({
      success: true,
      message: `User account "${user.username || user.email}" deleted successfully.`
    });
  } catch (error) {
    console.error('deleteRoleUser error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};
