import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

import * as superAdminPerms from '../../School-ERP/SuperAdmin/src/utils/permissions.js';
import * as branchAdminPerms from '../../School-ERP/Branch-Admin/src/utils/permissions.js';
import * as schoolErpPerms from '../../School-ERP/School_ERP/src/utils/permissions.js';
import * as teacherPanelPerms from '../../School-ERP/Teache_Panel/src/utils/permissions.js';
import * as accountantPerms from '../../School-ERP/Accountant/src/utils/permissions.js';

const PANELS = [
  ['SuperAdmin', superAdminPerms],
  ['Branch-Admin', branchAdminPerms],
  ['School_ERP', schoolErpPerms],
  ['Teache_Panel', teacherPanelPerms],
  ['Accountant', accountantPerms]
];

describe('Cross-Panel Frontend RBAC Utilities Parity', () => {
  for (const [panelName, mod] of PANELS) {
    it(`${panelName}: enforces empty permissions, Co-Admin isolation, and ON/OFF switches`, () => {
      const emptyCustomRole = { name: 'Custom Blank', role: 'Custom Blank', permissions: [] };
      assert.equal(mod.isFullAdmin(emptyCustomRole), false);
      assert.equal(mod.hasPermission(emptyCustomRole, 'students', 'view'), false);
      assert.equal(mod.hasPermission(emptyCustomRole, 'fees', 'create'), false);

      // Co-Admin must NOT auto-bypass via "admin" substring
      const coAdmin = { name: 'CoAdmin User', role: 'Co-Admin', permissions: ['students.list.view'] };
      assert.equal(mod.isFullAdmin(coAdmin), false);
      assert.equal(mod.hasPermission(coAdmin, 'students', 'view'), true);
      assert.equal(mod.hasPermission(coAdmin, 'roles', 'manage'), false);

      // Role switch / permission toggle ON -> OFF
      const accountant = { name: 'Acc', role: 'Accountant', permissions: ['fees.collect.manage', 'accounts.income.manage'] };
      assert.equal(mod.hasPermission(accountant, 'fees', 'create'), true);
      assert.equal(mod.hasPermission(accountant, 'accounts', 'edit'), true);
      assert.equal(mod.hasPermission(accountant, 'hr', 'delete'), false);

      const accountantRevoked = { ...accountant, permissions: [] };
      assert.equal(mod.hasPermission(accountantRevoked, 'fees', 'create'), false);

      // SuperAdmin explicit vs non-SuperAdmin
      const sa = { email: 'ryadavy498@gmail.com', role: 'SuperAdmin', scope: 'superadmin', permissions: ['all'] };
      assert.equal(mod.isGlobalSuperAdmin(sa), true);
      assert.equal(mod.hasAllPermissions(sa, ['tenants.create', 'billing.invoices.manage']), true);
    });
  }
});
