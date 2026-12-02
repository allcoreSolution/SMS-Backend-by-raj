// middleware/authMiddleware.js
const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');
const Role = require('../models/Role');
const User = require('../models/User');
const Staff = require('../models/Staff');
const Parent = require('../models/Parent');
const Student = require('../models/Student');
const { Driver } = require('../models/Transport');

const {
  isGlobalSuperAdmin,
  isFullAdmin,
  hasPermission,
  hasAnyPermission,
  normalizeUserPermissions,
  getRoleName,
  getRoleScope
} = require('../utils/permissionUtils');

const normalizeRole = (user, fallback) => {
  const role = user?.role;
  if (typeof role === 'string') return role;
  return role?.name || fallback || 'Member';
};

const protect = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader?.startsWith('Bearer ')) {
      return res.status(401).json({ success: false, message: 'Authentication required' });
    }

    const token = authHeader.slice(7).trim();
    if (!token) {
      return res.status(401).json({ success: false, message: 'Invalid authentication configuration' });
    }

    // Support demo driver tokens
    if (token.startsWith('demo-driver-token-')) {
      const rawId = token.replace('demo-driver-token-', '').trim();
      let driver = await Driver.findOne({
        $or: [
          { driverId: rawId.toUpperCase() },
          { driverId: rawId },
          { driverId: `DRV-${rawId.replace(/^DRV-?/i, '')}` }
        ]
      });
      if (!driver && mongoose.Types.ObjectId.isValid(rawId)) {
        driver = await Driver.findById(rawId);
      }
      if (!driver) {
        driver = await Driver.findOne({ status: 'Active' });
      }
      if (!driver) driver = await Driver.findOne();
      if (driver) {
        req.user = driver;
        req.userId = String(driver._id);
        req.authModel = 'Driver';
        req.userRole = 'Driver';
        return next();
      }
    }

    // Non-driver demo tokens are rejected unless explicitly opted-in outside production;
    // never fall back to SuperAdmin (ryadavy498@gmail.com) or set req.isDemoAdmin = true.
    if (process.env.ALLOW_DEMO_TOKENS === 'true' && process.env.NODE_ENV !== 'production') {
      if (token.startsWith('demo_staff_') || token.startsWith('demo_teacher_')) {
        const isStaffDemo = token.startsWith('demo_staff_');
        const fallbackUser = await User.findOne({
          email: isStaffDemo ? 'staff@school.edu' : 'teacher@school.edu'
        }).populate('role').catch(() => null);

        if (fallbackUser) {
          req.user = fallbackUser;
          req.userId = String(fallbackUser._id);
          req.authModel = 'User';
          req.userRole = normalizeRole(fallbackUser, isStaffDemo ? 'Staff' : 'Teacher');
          req.userScope = getRoleScope(fallbackUser);
          req.permissions = normalizeUserPermissions(fallbackUser);
          req.isDemoAdmin = false;
          return next();
        }
      }
    }

    if (!process.env.JWT_SECRET) {
      return res.status(401).json({ success: false, message: 'Invalid authentication configuration' });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const id = decoded.id || decoded._id || decoded.userId || decoded.sub;
    if (!id) {
      return res.status(401).json({ success: false, message: 'Invalid token payload' });
    }

    let user = await User.findById(id).populate('role').catch(() => null);
    let modelName = 'User';

    if (!user) {
      user = await Staff.findById(id).populate('role').catch(() => null);
      if (user) {
        modelName = 'Staff';
        user.isActive = true;
      }
    }

    if (!user) {
      user = await Parent.findById(id).catch(() => null);
      modelName = 'Parent';
    }

    if (!user) {
      user = await Student.findById(id).catch(() => null);
      modelName = 'Student';
    }

    if (!user) {
      user = await Driver.findById(id).catch(() => null);
      modelName = 'Driver';
    }

    if (!user) {
      return res.status(401).json({ success: false, message: 'Account not found' });
    }

    if (user.isActive === false || user.status === 'disabled') {
      return res.status(403).json({ success: false, message: 'Account disabled' });
    }

    req.user = user;
    req.userId = String(user._id);
    req.authModel = modelName;
    req.userRole = normalizeRole(user, modelName);
    req.userScope = getRoleScope(user);
    req.permissions = normalizeUserPermissions(user);
    
    // Multi-tenant resolution
    let resolvedTenantId = null;
    let tenantDoc = null;
    const TenantModel = require('../models/Tenant');

    if (user.tenant) {
      if (typeof user.tenant === 'object' && user.tenant.schoolName) {
        tenantDoc = user.tenant;
        resolvedTenantId = String(tenantDoc._id);
      } else {
        resolvedTenantId = String(user.tenant._id || user.tenant);
        tenantDoc = await TenantModel.findById(resolvedTenantId).catch(() => null);
      }
    } else if (req.headers['x-tenant-id'] && isGlobalSuperAdmin(user)) {
      try {
        const { resolveTenant } = require('../services/tenantResolver');
        const resolved = await resolveTenant(req.headers['x-tenant-id']);
        if (resolved) {
          resolvedTenantId = String(resolved.tenantId);
          tenantDoc = await TenantModel.findById(resolvedTenantId).catch(() => null);
        }
      } catch (_) {}
    }

    req.tenantId = resolvedTenantId;
    req.tenantDoc = tenantDoc;
    req.isDemoAdmin = isGlobalSuperAdmin(user);

    // 1. SuperAdmin Termination & Data Lockout Enforcement
    const isGlobalSA = isGlobalSuperAdmin(user);
    if (!isGlobalSA && tenantDoc) {
      const isSchoolLocked = tenantDoc.status === 'Terminated' || 
                             tenantDoc.status === 'Suspended' || 
                             tenantDoc.isTerminated === true;
      if (isSchoolLocked) {
        return res.status(403).json({
          success: false,
          schoolLocked: true,
          isTerminated: tenantDoc.status === 'Terminated' || tenantDoc.isTerminated === true,
          status: tenantDoc.status,
          message: `This school account (${tenantDoc.schoolName || 'Institution'}) has been ${tenantDoc.status?.toLowerCase() || 'terminated'} by SuperAdmin. All functions and data access are locked. Contact SuperAdmin for reactivation.`
        });
      }

      // 2. 1-Month (30 Days) Free Trial & Subscription Upgrade Paywall
      const isTrial = tenantDoc.isTrial !== false && (tenantDoc.plan === 'Trial' || tenantDoc.subscriptionStatus === 'Trial' || !tenantDoc.subscriptionEnd);
      const trialEndDate = tenantDoc.trialEndDate ? new Date(tenantDoc.trialEndDate) : new Date(new Date(tenantDoc.createdAt || Date.now()).getTime() + 30 * 24 * 60 * 60 * 1000);
      const isTrialExpired = isTrial && (Date.now() > trialEndDate.getTime());
      const daysRemaining = Math.max(0, Math.ceil((trialEndDate.getTime() - Date.now()) / (1000 * 60 * 60 * 24)));

      req.trialInfo = {
        isTrial,
        isExpired: isTrialExpired,
        daysRemaining,
        trialEndDate
      };

      // Block modification operations if 30-day trial is expired and not on a paid plan
      const path = req.originalUrl || req.url || '';
      const isExemptPath = path.includes('/subscription') || path.includes('/billing') || path.includes('/payment') || path.includes('/auth/logout');
      if (isTrialExpired && ['POST', 'PUT', 'PATCH', 'DELETE'].includes(req.method) && !isExemptPath) {
        return res.status(402).json({
          success: false,
          trialExpired: true,
          message: 'Your 30-day free trial has expired. Please upgrade your subscription plan to continue using School ERP.'
        });
      }
    }

    next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: error.name === 'TokenExpiredError' ? 'Token expired' : 'Invalid token'
    });
  }
};

const checkPermission = (...requiredPermissions) => (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({ success: false, message: 'Authentication required' });
  }
  if (hasAnyPermission(req.user, requiredPermissions)) {
    return next();
  }
  return res.status(403).json({
    success: false,
    message: `Permission denied: requires ${requiredPermissions.join(' or ')}`
  });
};

const authorizePermission = (moduleName, action = null) => (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({ success: false, message: 'Authentication required' });
  }
  if (hasPermission(req.user, moduleName, action)) {
    return next();
  }
  const label = action ? `${moduleName}.${action}` : moduleName;
  return res.status(403).json({
    success: false,
    message: `Permission denied: "${label}" privilege is required`
  });
};

const authorizeRoles = (...allowedRoles) => (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({ success: false, message: 'Authentication required' });
  }
  if (isFullAdmin(req.user)) return next();
  const roleName = getRoleName(req.user).toLowerCase();
  const normalizedAllowed = allowedRoles.map((r) => String(r).trim().toLowerCase());
  if (normalizedAllowed.includes(roleName)) {
    return next();
  }
  return res.status(403).json({
    success: false,
    message: `Access denied: requires role [${allowedRoles.join(', ')}]`
  });
};

const authorizeSuperAdmin = (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({ success: false, message: 'Authentication required' });
  }
  const scope = getRoleScope(req.user);
  if (isGlobalSuperAdmin(req.user) || scope === 'superadmin') {
    return next();
  }
  return res.status(403).json({
    success: false,
    message: 'Access denied: SuperAdmin platform privileges required'
  });
};

const authorizeBranchOrSuperAdmin = (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({ success: false, message: 'Authentication required' });
  }
  const roleName = getRoleName(req.user).toLowerCase();
  const scope = getRoleScope(req.user);
  if (
    isGlobalSuperAdmin(req.user) ||
    scope === 'branch' ||
    roleName === 'branchadmin' ||
    roleName === 'branch admin' ||
    roleName === 'admin' ||
    hasAnyPermission(req.user, ['overview.view', 'branches.view', 'finances.fees.view', 'finances.expense.view'])
  ) {
    return next();
  }
  return res.status(403).json({
    success: false,
    message: 'Access denied: Branch Admin privileges required'
  });
};

const checkStudentOrAdmin = (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({ success: false, message: 'Authentication required' });
  }
  if (isFullAdmin(req.user)) return next();

  const requestedId = String(req.params.studentId || req.params.id || req.body.studentId || '');
  if (req.authModel === 'Student' && requestedId === String(req.user._id)) return next();
  if (req.authModel === 'Parent') {
    const children = Array.isArray(req.user.children) ? req.user.children.map((c) => String(c?._id || c)) : [];
    if (!requestedId || children.includes(requestedId)) return next();
  }

  return res.status(403).json({ success: false, message: 'Access denied' });
};

const authorizeDriver = (req, res, next) => {
  const role = String(req.userRole || '').toLowerCase();
  const isDriver = req.authModel === 'Driver' || role === 'driver';
  if (!isDriver && !isFullAdmin(req.user)) {
    return res.status(403).json({ success: false, message: 'Access denied: Driver role required' });
  }
  next();
};

const optionalProtect = async (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    return protect(req, res, next);
  }
  next();
};

module.exports = {
  protect,
  optionalProtect,
  checkPermission,
  authorizePermission,
  authorizeRoles,
  authorizeSuperAdmin,
  authorizeBranchOrSuperAdmin,
  checkStudentOrAdmin,
  authorizeDriver
};
