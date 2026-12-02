const { describe, it, before, after, beforeEach } = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');
const express = require('express');
const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');

process.env.JWT_SECRET = process.env.JWT_SECRET || 'test-rbac-secret-key-2026';
process.env.NODE_ENV = 'test';

const {
  hasPermission,
  hasAnyPermission,
  hasAllPermissions,
  isFullAdmin,
  isGlobalSuperAdmin,
  normalizeUserPermissions,
  getRoleName
} = require('../utils/permissionUtils');

const Role = require('../models/Role');
const User = require('../models/User');
const Staff = require('../models/Staff');
const Parent = require('../models/Parent');
const Student = require('../models/Student');
const Tenant = require('../models/Tenant');
const GlobalSetting = require('../models/GlobalSetting');
const FeeChallan = require('../models/FeeChallan');
const { Driver } = require('../models/Transport');

const { protect, authorizePermission, authorizeSuperAdmin, authorizeDriver, checkStudentOrAdmin } = require('../middleware/authMiddleware');
const roleController = require('../controllers/roleController');
const authController = require('../controllers/authController');

// ---------------------------------------------------------------------------
// 1. PURE RBAC ENGINE UNIT TESTS
// ---------------------------------------------------------------------------
describe('Centralized permissionUtils (Backend)', () => {
  it('denies everything for null user, empty role, or empty custom role permissions', () => {
    assert.equal(hasPermission(null, 'students', 'view'), false);
    const emptyCustomUser = { _id: 'u1', username: 'custom_user', role: { name: 'CustomClerk', scope: 'school', permissions: [] } };
    assert.equal(hasPermission(emptyCustomUser, 'students', 'view'), false);
    assert.equal(hasPermission(emptyCustomUser, 'fees', 'create'), false);
    assert.equal(isFullAdmin(emptyCustomUser), false);
    assert.equal(isGlobalSuperAdmin(emptyCustomUser), false);
  });

  it('never grants admin privileges from username substring alone (anti-bypass)', () => {
    const spoofed = {
      _id: 'u2',
      username: 'superadmin_hacker',
      email: 'hacker@school.edu',
      role: { name: 'CustomStaff', scope: 'school', permissions: ['library.books.manage'] }
    };
    assert.equal(isGlobalSuperAdmin(spoofed), false);
    assert.equal(isFullAdmin(spoofed), false);
    assert.equal(hasPermission(spoofed, 'roles', 'manage'), false);
    assert.equal(hasPermission(spoofed, 'hr', 'delete'), false);
    assert.equal(hasPermission(spoofed, 'library', 'create'), true);
  });

  it('enforces independent CRUD + Manage + Approve + Export actions', () => {
    const viewOnly = {
      _id: 'u3',
      role: { name: 'Auditor', scope: 'school', permissions: ['fees.view', 'reports.export'] }
    };
    assert.equal(hasPermission(viewOnly, 'fees', 'view'), true);
    assert.equal(hasPermission(viewOnly, 'fees', 'create'), false);
    assert.equal(hasPermission(viewOnly, 'fees', 'edit'), false);
    assert.equal(hasPermission(viewOnly, 'fees', 'delete'), false);
    assert.equal(hasPermission(viewOnly, 'fees', 'approve'), false);
    assert.equal(hasPermission(viewOnly, 'reports', 'export'), true);
    assert.equal(hasPermission(viewOnly, 'reports', 'delete'), false);

    const approver = {
      _id: 'u4',
      role: { name: 'HR Manager', scope: 'school', permissions: ['hr.view', 'hr.approve'] }
    };
    assert.equal(hasPermission(approver, 'hr', 'view'), true);
    assert.equal(hasPermission(approver, 'hr', 'approve'), true);
    assert.equal(hasPermission(approver, 'hr', 'delete'), false);
  });

  it('respects sub-module isolation and legacy permission mappings', () => {
    const teacher = {
      _id: 't1',
      role: { name: 'Teacher', scope: 'school', permissions: ['academics.timetable.manage', 'exams.marks.entry'] }
    };
    assert.equal(hasPermission(teacher, 'academics.timetable', 'edit'), true);
    assert.equal(hasPermission(teacher, 'academics.classes', 'delete'), false);
    assert.equal(hasPermission(teacher, 'exams.marks', 'create'), true);
    assert.equal(hasPermission(teacher, 'exams.types', 'delete'), false);

    const legacyAccountant = {
      _id: 'a1',
      role: { name: 'Accountant', scope: 'school', permissions: ['manage_finance'] }
    };
    assert.equal(hasPermission(legacyAccountant, 'fees', 'create'), true);
    assert.equal(hasPermission(legacyAccountant, 'accounts', 'delete'), true);
    assert.equal(hasPermission(legacyAccountant, 'hr', 'view'), false);
  });

  it('evaluates hasAnyPermission and hasAllPermissions accurately', () => {
    const coAdmin = {
      _id: 'c1',
      role: { name: 'Co-Admin', scope: 'school', permissions: ['students.list.view', 'hr.leaves.manage'] }
    };
    assert.equal(isFullAdmin(coAdmin), false);
    assert.equal(hasAnyPermission(coAdmin, [['students', 'view'], ['fees', 'delete']]), true);
    assert.equal(hasAllPermissions(coAdmin, [['students', 'view'], ['hr', 'approve']]), true);
    assert.equal(hasAllPermissions(coAdmin, [['students', 'view'], ['fees', 'delete']]), false);
  });
});

// ---------------------------------------------------------------------------
// 2. EXPRESS INTEGRATION TESTS (AUTH, CRUD, ESCALATION, TENANT ISOLATION)
// ---------------------------------------------------------------------------
describe('Express RBAC Middleware & Route Enforcement', () => {
  let server;
  let baseUrl;

  const tenantA = new mongoose.Types.ObjectId('64a0000000000000000000a1');
  const tenantB = new mongoose.Types.ObjectId('64a0000000000000000000b2');
  const roleTeacherId = new mongoose.Types.ObjectId('64a000000000000000000101');
  const roleAdminAId = new mongoose.Types.ObjectId('64a000000000000000000102');
  const roleSuperId = new mongoose.Types.ObjectId('64a000000000000000000103');
  const roleCustomId = new mongoose.Types.ObjectId('64a000000000000000000104');
  const roleRoleBId = new mongoose.Types.ObjectId('64a000000000000000000105');

  const userIds = {
    superAdmin: '64a000000000000000000201',
    schoolAdminA: '64a000000000000000000202',
    teacherA: '64a000000000000000000203',
    customA: '64a000000000000000000204',
    disabledUser: '64a000000000000000000205',
    studentA: '64a000000000000000000301',
    studentB: '64a000000000000000000302',
    driverA: '64a000000000000000000401'
  };

  let dynamicCustomPerms = ['fees.view', 'fees.create'];

  const dbUsers = new Map();
  const dbRoles = new Map();
  const backups = {};

  function resetMockStore() {
    dynamicCustomPerms = ['fees.view', 'fees.create'];
    dbRoles.clear();
    dbRoles.set(String(roleSuperId), { _id: roleSuperId, name: 'SuperAdmin', scope: 'superadmin', tenant: null, permissions: ['all'], isSystem: true });
    dbRoles.set(String(roleAdminAId), { _id: roleAdminAId, name: 'Admin', scope: 'school', tenant: tenantA, permissions: ['all'], isSystem: true });
    dbRoles.set(String(roleTeacherId), { _id: roleTeacherId, name: 'Teacher', scope: 'school', tenant: tenantA, permissions: ['students.list.view', 'students.attendance.manage', 'exams.marks.entry'] });
    dbRoles.set(String(roleCustomId), {
      _id: roleCustomId,
      name: 'Fee Junior',
      scope: 'school',
      tenant: tenantA,
      get permissions() { return dynamicCustomPerms; },
      set permissions(v) { dynamicCustomPerms = v; }
    });
    dbRoles.set(String(roleRoleBId), { _id: roleRoleBId, name: 'Other School Role', scope: 'school', tenant: tenantB, permissions: ['students.list.view'] });

    dbUsers.clear();
    dbUsers.set(userIds.superAdmin, {
      _id: userIds.superAdmin, username: 'super', email: 'super@platform.io', isActive: true, tenant: null,
      role: dbRoles.get(String(roleSuperId))
    });
    dbUsers.set(userIds.schoolAdminA, {
      _id: userIds.schoolAdminA, username: 'adminA', email: 'adminA@school.edu', isActive: true, tenant: tenantA,
      role: dbRoles.get(String(roleAdminAId))
    });
    dbUsers.set(userIds.teacherA, {
      _id: userIds.teacherA, username: 'teacherA', email: 'teacherA@school.edu', isActive: true, tenant: tenantA,
      role: dbRoles.get(String(roleTeacherId))
    });
    dbUsers.set(userIds.customA, {
      _id: userIds.customA, username: 'customA', email: 'customA@school.edu', isActive: true, tenant: tenantA,
      role: dbRoles.get(String(roleCustomId))
    });
    dbUsers.set(userIds.disabledUser, {
      _id: userIds.disabledUser, username: 'locked', email: 'locked@school.edu', isActive: false, tenant: tenantA,
      role: dbRoles.get(String(roleTeacherId))
    });
  }

  const makeFindResult = (doc) => {
    const queryObj = {
      select() { return queryObj; },
      populate() { return queryObj; },
      lean() { return Promise.resolve(doc); },
      then(resolve, reject) { return Promise.resolve(doc).then(resolve, reject); },
      catch(reject) { return Promise.resolve(doc).catch(reject); }
    };
    return queryObj;
  };

  before(async () => {
    backups.UserFindById = User.findById;
    backups.UserFindOne = User.findOne;
    backups.StaffFindById = Staff.findById;
    backups.StaffFindOne = Staff.findOne;
    backups.ParentFindById = Parent.findById;
    backups.StudentFindById = Student.findById;
    backups.DriverFindById = Driver.findById;
    backups.TenantFindById = Tenant.findById;
    backups.TenantFindOne = Tenant.findOne;
    backups.GlobalSettingFindOne = GlobalSetting.findOne;
    backups.RoleFindById = Role.findById;
    backups.RoleFindOne = Role.findOne;
    backups.FeeChallanFindOne = FeeChallan.findOne;

    User.findById = (id) => makeFindResult(dbUsers.get(String(id)) || null);
    User.findOne = () => makeFindResult(null);
    Staff.findById = () => makeFindResult(null);
    Staff.findOne = () => makeFindResult(null);
    Parent.findById = () => makeFindResult(null);
    Student.findById = (id) => {
      if (String(id) === userIds.studentA) {
        return makeFindResult({ _id: userIds.studentA, email: 'stuA@school.edu', studentEmail: 'stuA@school.edu', tenant: tenantA, isActive: true });
      }
      return makeFindResult(null);
    };
    Driver.findById = (id) => {
      if (String(id) === userIds.driverA) {
        return makeFindResult({ _id: userIds.driverA, email: 'drvA@school.edu', tenant: tenantA, status: 'Active' });
      }
      return makeFindResult(null);
    };
    Tenant.findById = (id) => makeFindResult({ _id: id, schoolName: 'Mock School', status: 'Active', isTrial: false });
    Tenant.findOne = () => makeFindResult({ _id: tenantA, schoolName: 'Mock School', status: 'Active', isTrial: false });
    GlobalSetting.findOne = () => makeFindResult(null);
    Role.findById = (id) => makeFindResult(dbRoles.get(String(id)) || null);
    Role.findOne = (q) => {
      for (const r of dbRoles.values()) {
        if (q?.name && String(r.name).toLowerCase() === String(q.name).toLowerCase()) return makeFindResult(r);
      }
      return makeFindResult(null);
    };
    FeeChallan.findOne = () => ({
      populate: () => Promise.resolve({
        _id: 'ch1',
        challanNo: 'CH-100',
        student: { _id: userIds.studentB, studentEmail: 'other@school.edu', guardianEmail: 'otherparent@school.edu' }
      })
    });

    resetMockStore();

    const app = express();
    app.use(express.json());

    app.get('/api/auth/me', protect, authController.getMe);
    app.post('/api/auth/register', authController.register);
    app.get('/api/superadmin/health', protect, authorizeSuperAdmin, (req, res) => res.json({ success: true }));

    // Granular CRUD endpoints
    app.get('/api/fees/collect', protect, authorizePermission('fees', 'view'), (req, res) => res.json({ success: true }));
    app.post('/api/fees/collect', protect, authorizePermission(['fees.collect.manage', 'fees.create']), (req, res) => res.status(201).json({ success: true }));
    app.put('/api/fees/collect/:id', protect, authorizePermission('fees', 'edit'), (req, res) => res.json({ success: true }));
    app.delete('/api/fees/collect/:id', protect, authorizePermission('fees', 'delete'), (req, res) => res.json({ success: true }));
    app.post('/api/accounts/income', protect, authorizePermission('accounts', 'create'), (req, res) => res.status(201).json({ success: true }));
    app.delete('/api/hr/departments/:id', protect, authorizePermission('hr', 'delete'), (req, res) => res.json({ success: true }));
    app.get('/api/library/books', protect, (req, res) => res.json({ success: true }));
    app.post('/api/library/books', protect, authorizePermission('library.books', 'create'), (req, res) => res.status(201).json({ success: true }));

    // Role controller endpoints under protect
    app.get('/api/roles', protect, roleController.getRoles);
    app.post('/api/roles', protect, authorizePermission(['settings.roles.manage', 'roles.manage']), roleController.createRole);
    app.put('/api/roles/:id', protect, authorizePermission(['settings.roles.manage', 'roles.manage']), roleController.updateRole);
    app.delete('/api/roles/:id', protect, authorizePermission(['settings.roles.manage', 'roles.manage']), roleController.deleteRole);
    app.put('/api/roles/users/:id', protect, authorizePermission(['settings.roles.manage', 'roles.manage']), roleController.updateRoleUser);

    // Fee challan route to verify IDOR fix + student route
    const feeChallanRoutes = require('../routes/feeChallanRoutes');
    app.use('/api/fees/challans', feeChallanRoutes);
    app.get('/api/students/:id', protect, checkStudentOrAdmin, (req, res) => res.json({ success: true, id: req.params.id }));
    app.get('/api/transport/driver/assigned', protect, authorizeDriver, (req, res) => res.json({ success: true }));

    server = app.listen(0);
    await new Promise((resolve) => server.once('listening', resolve));
    const { port } = server.address();
    baseUrl = `http://127.0.0.1:${port}`;
  });

  beforeEach(() => {
    resetMockStore();
  });

  after(async () => {
    Object.assign(User, { findById: backups.UserFindById, findOne: backups.UserFindOne });
    Staff.findById = backups.StaffFindById;
    Staff.findOne = backups.StaffFindOne;
    Parent.findById = backups.ParentFindById;
    Student.findById = backups.StudentFindById;
    Driver.findById = backups.DriverFindById;
    Tenant.findById = backups.TenantFindById;
    Tenant.findOne = backups.TenantFindOne;
    GlobalSetting.findOne = backups.GlobalSettingFindOne;
    Object.assign(Role, { findById: backups.RoleFindById, findOne: backups.RoleFindOne });
    FeeChallan.findOne = backups.FeeChallanFindOne;
    if (server) await new Promise((resolve) => server.close(resolve));
  });

  const signToken = (id, opts = {}) => jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '1h', ...opts });

  async function request(path, { method = 'GET', token = null, body = null } = {}) {
    const headers = { 'Content-Type': 'application/json' };
    if (token) headers.Authorization = `Bearer ${token}`;
    const res = await fetch(`${baseUrl}${path}`, {
      method,
      headers,
      body: body ? JSON.stringify(body) : undefined
    });
    const json = await res.json().catch(() => ({}));
    return { status: res.status, data: json };
  }

  it('rejects missing, expired, disabled, and spoofed demo tokens (401/403)', async () => {
    const noAuth = await request('/api/auth/me');
    assert.equal(noAuth.status, 401);

    const expired = signToken(userIds.schoolAdminA, { expiresIn: '-10s' });
    const expRes = await request('/api/auth/me', { token: expired });
    assert.equal(expRes.status, 401);

    const spoofRes = await request('/api/superadmin/health', { token: 'demo-superadmin-hacker-token' });
    assert.equal(spoofRes.status, 401);

    const disabledRes = await request('/api/auth/me', { token: signToken(userIds.disabledUser) });
    assert.equal(disabledRes.status, 403);
  });

  it('returns live permissions on /api/auth/me and enforces immediate revocation', async () => {
    const customToken = signToken(userIds.customA);

    const meBefore = await request('/api/auth/me', { token: customToken });
    assert.equal(meBefore.status, 200);
    assert.deepEqual(meBefore.data.data.permissions, ['fees.view', 'fees.create']);

    // Initially can view & create fees, cannot edit/delete fees or create income
    assert.equal((await request('/api/fees/collect', { token: customToken })).status, 200);
    assert.equal((await request('/api/fees/collect', { method: 'POST', token: customToken, body: {} })).status, 201);
    assert.equal((await request('/api/fees/collect/1', { method: 'PUT', token: customToken, body: {} })).status, 403);
    assert.equal((await request('/api/fees/collect/1', { method: 'DELETE', token: customToken })).status, 403);
    assert.equal((await request('/api/accounts/income', { method: 'POST', token: customToken, body: {} })).status, 403);

    // Revoke all permissions dynamically in DB without issuing a new JWT
    dynamicCustomPerms = [];

    const meAfter = await request('/api/auth/me', { token: customToken });
    assert.equal(meAfter.status, 200);
    assert.deepEqual(meAfter.data.data.permissions, []);

    // Same JWT immediately receives 403 once permission switched OFF
    assert.equal((await request('/api/fees/collect', { token: customToken })).status, 403);
    assert.equal((await request('/api/fees/collect', { method: 'POST', token: customToken, body: {} })).status, 403);
  });

  it('enforces backend module CRUD protection across HR, Accounts, Library, and SuperAdmin', async () => {
    const teacherToken = signToken(userIds.teacherA);
    const superToken = signToken(userIds.superAdmin);
    const adminToken = signToken(userIds.schoolAdminA);

    // Teacher blocked from admin routes & SuperAdmin routes
    assert.equal((await request('/api/superadmin/health', { token: teacherToken })).status, 403);
    assert.equal((await request('/api/superadmin/health', { token: adminToken })).status, 403);
    assert.equal((await request('/api/superadmin/health', { token: superToken })).status, 200);

    assert.equal((await request('/api/hr/departments/1', { method: 'DELETE', token: teacherToken })).status, 403);
    assert.equal((await request('/api/library/books', { token: teacherToken })).status, 200);
    assert.equal((await request('/api/library/books', { method: 'POST', token: teacherToken, body: {} })).status, 403);
    assert.equal((await request('/api/hr/departments/1', { method: 'DELETE', token: adminToken })).status, 200);
  });

  it('prevents self-role escalation, wildcard privilege injection, and unauthenticated Admin signup', async () => {
    const adminToken = signToken(userIds.schoolAdminA);
    const teacherToken = signToken(userIds.teacherA);

    // Unauthenticated signup trying to register Admin / SuperAdmin -> 403
    const regAdmin = await request('/api/auth/register', {
      method: 'POST',
      body: { username: 'bad', email: 'bad@x.com', password: 'Password1!', role: 'Admin' }
    });
    assert.equal(regAdmin.status, 403);

    const regSuper = await request('/api/auth/register', {
      method: 'POST',
      body: { username: 'bad2', email: 'bad2@x.com', password: 'Password1!', role: 'SuperAdmin' }
    });
    assert.equal(regSuper.status, 403);

    // School Admin cannot change their own role via updateRoleUser
    const selfChange = await request(`/api/roles/users/${userIds.schoolAdminA}`, {
      method: 'PUT',
      token: adminToken,
      body: { roleId: String(roleCustomId) }
    });
    assert.equal(selfChange.status, 403);

    // Non-full-admin (e.g. Co-Admin with settings.roles.manage) cannot create a role with wildcard ['all'] / ['*']
    dynamicCustomPerms = ['settings.roles.manage'];
    const customRoleMgrToken = signToken(userIds.customA);
    const wildcardRole = await request('/api/roles', {
      method: 'POST',
      token: customRoleMgrToken,
      body: { name: 'RogueAdmin', scope: 'school', permissions: ['all'] }
    });
    assert.equal(wildcardRole.status, 403);

    // School Admin cannot create a platform-wide superadmin scope role
    const superScopeRole = await request('/api/roles', {
      method: 'POST',
      token: adminToken,
      body: { name: 'FakeSA', scope: 'superadmin', permissions: ['tenants.view'] }
    });
    assert.equal(superScopeRole.status, 403);

    // Teacher cannot read superadmin role list
    const readSaRoles = await request('/api/roles?scope=superadmin', { token: teacherToken });
    assert.equal(readSaRoles.status, 403);
  });

  it('enforces multi-tenant isolation & student/driver boundary checks (no IDOR)', async () => {
    const adminTokenA = signToken(userIds.schoolAdminA);
    const studentTokenA = signToken(userIds.studentA);
    const driverTokenA = signToken(userIds.driverA);

    // School Admin A cannot modify or delete School B's role
    const crossUpdate = await request(`/api/roles/${String(roleRoleBId)}`, {
      method: 'PUT',
      token: adminTokenA,
      body: { permissions: ['students.list.view'] }
    });
    assert.equal(crossUpdate.status, 403);

    const crossDelete = await request(`/api/roles/${String(roleRoleBId)}`, {
      method: 'DELETE',
      token: adminTokenA
    });
    assert.equal(crossDelete.status, 403);

    // Student A can read own profile, blocked from reading Student B profile and blocked from Challan CH-100 (owned by other@school.edu)
    assert.equal((await request(`/api/students/${userIds.studentA}`, { token: studentTokenA })).status, 200);
    assert.equal((await request(`/api/students/${userIds.studentB}`, { token: studentTokenA })).status, 403);
    assert.equal((await request('/api/fees/challans/CH-100', { token: studentTokenA })).status, 403);

    // Driver can call driver transport route; Student cannot
    assert.equal((await request('/api/transport/driver/assigned', { token: driverTokenA })).status, 200);
    assert.equal((await request('/api/transport/driver/assigned', { token: studentTokenA })).status, 403);
  });
});
