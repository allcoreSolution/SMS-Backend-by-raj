// utils/permissionUtils.js

const ACTION_SYNONYMS = {
  view: ['view', 'read', 'list', 'get', 'due', 'logs', 'profile', 'reports', 'live', 'coverage', 'manage', 'entry', 'collect', 'assign', 'submit'],
  read: ['view', 'read', 'list', 'get', 'due', 'logs', 'profile', 'reports', 'coverage', 'manage', 'entry', 'collect', 'assign', 'submit'],
  create: ['create', 'add', 'submit', 'upload', 'register', 'assign', 'entry', 'collect', 'manage', 'schedule'],
  add: ['create', 'add', 'submit', 'upload', 'register', 'entry', 'collect', 'manage'],
  edit: ['edit', 'update', 'manage', 'setup', 'entry', 'collect', 'assign', 'status', 'remarks', 'reply'],
  update: ['edit', 'update', 'manage', 'setup', 'entry', 'collect', 'assign', 'status', 'remarks', 'reply'],
  delete: ['delete', 'remove', 'revert', 'exit', 'manage', 'close'],
  remove: ['delete', 'remove', 'revert', 'exit', 'manage', 'close'],
  manage: ['manage', 'edit', 'update', 'setup', 'entry', 'collect', 'assign', 'config'],
  approve: ['approve', 'approvals', 'review', 'manage', 'status'],
  export: ['export', 'download', 'print', 'reports', 'challans', 'admit_cards', 'report_cards', 'manage']
};

const LEGACY_PERMISSION_MAP = {
  manage_finance: ['fees', 'accounts'],
  manage_roles: ['settings.roles', 'team.roles', 'roles'],
  view_students: ['students.view', 'students.read', 'students.list.view'],
  create_students: ['students.create', 'students.admission.create'],
  update_students: ['students.edit', 'students.profile.edit'],
  delete_students: ['students.delete', 'students.exit.manage'],
  view_staff: ['hr.view', 'hr.read', 'hr.staff.manage'],
  create_staff: ['hr.create', 'hr.staff.manage'],
  update_staff: ['hr.edit', 'hr.staff.manage'],
  delete_staff: ['hr.delete', 'hr.staff.manage'],
  send_whatsapp: ['communication', 'comms.meta_dlt.manage'],
  manage_whatsapp: ['communication', 'comms']
};

function getRoleName(user) {
  if (!user) return '';
  if (typeof user.role === 'object' && user.role !== null) {
    return String(user.role.name || user.roleName || '').trim();
  }
  return String(user.roleName || user.role || '').trim();
}

function getRoleScope(user) {
  if (!user) return '';
  if (typeof user.role === 'object' && user.role !== null && user.role.scope) {
    return String(user.role.scope).trim().toLowerCase();
  }
  return String(user.roleScope || user.scope || '').trim().toLowerCase();
}

function normalizeUserPermissions(user) {
  if (!user) return [];
  const raw = Array.isArray(user.permissions)
    ? user.permissions
    : (Array.isArray(user.role?.permissions) ? user.role.permissions : []);
  return raw
    .map((p) => String(p || '').trim().toLowerCase())
    .filter(Boolean);
}

/**
 * True ONLY for explicit platform-level SuperAdmin accounts.
 * Never checks username substring to avoid privilege escalation.
 */
function isGlobalSuperAdmin(user) {
  if (!user) return false;
  const roleName = getRoleName(user).toLowerCase();
  const scope = getRoleScope(user);
  const perms = normalizeUserPermissions(user);
  const email = String(user.email || '').toLowerCase();

  if (roleName === 'superadmin' || roleName === 'super admin') return true;
  if (email === 'ryadavy498@gmail.com') return true;
  if (scope === 'superadmin' && (perms.includes('*') || perms.includes('all'))) return true;
  return false;
}

/**
 * True for Campus Admin or Platform SuperAdmin with explicit admin role or wildcard permission.
 * Strictly excludes Co-Admin, Teacher, Staff, Accountant, and custom roles.
 */
function isFullAdmin(user) {
  if (!user) return false;
  if (isGlobalSuperAdmin(user)) return true;
  const roleName = getRoleName(user).toLowerCase();
  const perms = normalizeUserPermissions(user);
  if (perms.includes('*') || perms.includes('all')) return true;
  if (roleName === 'admin' || roleName === 'branchadmin' || roleName === 'branch admin') return true;
  return false;
}

/**
 * Canonical permission evaluator supporting:
 * - hasPermission(user, 'hr', 'create')
 * - hasPermission(user, 'hr.staff.manage')
 * - hasPermission(user, 'manage_finance')
 */
function hasPermission(user, moduleOrSlug, action = null) {
  if (!user || !moduleOrSlug) return false;
  if (isFullAdmin(user)) return true;

  const perms = normalizeUserPermissions(user);
  if (perms.length === 0) return false;

  const target = String(moduleOrSlug).trim().toLowerCase();

  // Case 1: Action specified explicitly: hasPermission(user, 'fees', 'delete') or hasPermission(user, 'academics.timetable', 'edit')
  if (action) {
    const cleanMod = target.split('.')[0];
    const cleanAct = String(action).trim().toLowerCase();
    const actSynonyms = ACTION_SYNONYMS[cleanAct] || [cleanAct];

    // Direct wildcard or module-level action (e.g. 'fees.*', 'fees.delete', 'fees.manage')
    if (
      perms.includes(cleanMod) ||
      perms.includes(`${cleanMod}.*`) ||
      perms.includes(`${cleanMod}.${cleanAct}`) ||
      perms.includes(`${cleanMod}.manage`)
    ) {
      return true;
    }

    // Sub-module target e.g. 'academics.timetable' + 'edit'
    if (target.includes('.')) {
      if (perms.includes(target) || perms.includes(`${target}.*`)) return true;
      for (const syn of actSynonyms) {
        if (perms.includes(`${target}.${syn}`)) return true;
      }
      // Also allow module-level synonyms like academics.edit for academics.timetable + edit
      for (const syn of actSynonyms) {
        if (perms.includes(`${cleanMod}.${syn}`)) return true;
      }
      if ((cleanMod === 'fees' || cleanMod === 'accounts') && perms.includes('manage_finance')) {
        return true;
      }
      if ((cleanMod === 'roles' || cleanMod === 'settings') && perms.includes('manage_roles')) {
        return true;
      }
      return false;
    }

    // Legacy wildcard permission (e.g. 'manage_finance' covers 'fees' and 'accounts')
    if ((cleanMod === 'fees' || cleanMod === 'accounts') && perms.includes('manage_finance')) {
      return true;
    }
    if ((cleanMod === 'roles' || cleanMod === 'settings') && perms.includes('manage_roles')) {
      return true;
    }

    // Action synonyms within the module (e.g. 'view' matches 'students.list.view', 'fees.due.view', 'fees.collect.manage')
    return perms.some((p) => {
      if (!p.startsWith(`${cleanMod}.`)) return false;
      const parts = p.split('.');
      const suffix = parts[parts.length - 1];
      const middle = parts.length > 2 ? parts[1] : '';
      return actSynonyms.includes(suffix) || actSynonyms.includes(middle);
    });
  }

  // Case 2: Exact slug, module prefix, or legacy key
  if (perms.includes(target)) return true;

  // Check mapped legacy keys (e.g. required 'manage_finance' satisfied by fees.* or accounts.*,
  // OR user holds 'manage_finance' and route checks 'fees.collect.manage')
  if (LEGACY_PERMISSION_MAP[target]) {
    const mapped = LEGACY_PERMISSION_MAP[target];
    if (mapped.some((m) => hasPermission(user, m))) return true;
  }

  if ((target.startsWith('fees.') || target === 'fees' || target.startsWith('accounts.') || target === 'accounts') && perms.includes('manage_finance')) {
    return true;
  }
  if ((target.includes('roles') || target.startsWith('roles')) && perms.includes('manage_roles')) {
    return true;
  }

  if (target.includes('.')) {
    const parts = target.split('.');
    const mod = parts[0];
    if (perms.includes(mod) || perms.includes(`${mod}.*`)) return true;
    // Also check last segment as action if e.g. 'students.admission.create' vs 'students.create'
    const lastSeg = parts[parts.length - 1];
    if (['view', 'read', 'create', 'add', 'edit', 'update', 'delete', 'remove', 'export'].includes(lastSeg)) {
      if (perms.includes(`${mod}.${lastSeg}`)) return true;
    }
    return false;
  }

  // Single module name without action (e.g. 'students' or 'hr'): any permission under that module
  return perms.some((p) => p === target || p.startsWith(`${target}.`));
}

function hasAnyPermission(user, requiredList = []) {
  if (!user) return false;
  if (isFullAdmin(user)) return true;
  if (!Array.isArray(requiredList) || requiredList.length === 0) return true;
  return requiredList.some((perm) => {
    if (Array.isArray(perm)) {
      return hasPermission(user, perm[0], perm[1]);
    }
    return hasPermission(user, perm);
  });
}

function hasAllPermissions(user, requiredList = []) {
  if (!user) return false;
  if (isFullAdmin(user)) return true;
  if (!Array.isArray(requiredList) || requiredList.length === 0) return true;
  return requiredList.every((perm) => {
    if (Array.isArray(perm)) {
      return hasPermission(user, perm[0], perm[1]);
    }
    return hasPermission(user, perm);
  });
}

module.exports = {
  ACTION_SYNONYMS,
  LEGACY_PERMISSION_MAP,
  getRoleName,
  getRoleScope,
  normalizeUserPermissions,
  isGlobalSuperAdmin,
  isFullAdmin,
  hasPermission,
  hasAnyPermission,
  hasAllPermissions
};
