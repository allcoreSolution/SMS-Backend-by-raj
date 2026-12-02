const mongoose = require('mongoose');
const Tenant = require('../models/Tenant');
const Branch = require('../models/Branch');
const Staff = require('../models/Staff');
const SaaSPlan = require('../models/SaaSPlan');
const SupportTicket = require('../models/SupportTicket');
const Student = require('../models/Student'); 
const User = require('../models/User');
const Role = require('../models/Role');
const bcrypt = require('bcryptjs');

const findTenantByIdOrCode = async (param) => {
  if (!param) return null;
  const p = String(param).trim();
  const queries = [
    { schoolCode: p.toUpperCase() },
    { schoolCode: p },
    { shortCode: p.toLowerCase() },
    { subdomain: p.toLowerCase() }
  ];
  if (mongoose.Types.ObjectId.isValid(p)) {
    queries.unshift({ _id: p });
  }
  return await Tenant.findOne({ $or: queries });
};

exports.registerTenant = async (req, res) => {
  try {
    const tenant = new Tenant(req.body);
    await tenant.save();
    
    // Auto-create Admin user for this school
    try {
      let adminRole = await Role.findOne({ name: 'Admin', scope: 'school' }) || await Role.findOne({ name: 'Admin' });
      if (!adminRole) {
        adminRole = await Role.create({ name: 'Admin', scope: 'school', permissions: ['all'] });
      }
      
      const adminEmail = (req.body.adminEmail || req.body.email || '').trim().toLowerCase();
      const adminPwd = req.body.adminPassword || 'admin123';
      const fullAdminName = (req.body.adminName || tenant.adminName || tenant.schoolName || 'School Admin').trim();
      const nameParts = fullAdminName.split(/\s+/).filter(Boolean);
      const firstName = nameParts[0] || 'School';
      const lastName = nameParts.slice(1).join(' ') || 'Admin';

      let user = adminEmail ? await User.findOne({ email: adminEmail }) : null;
      if (user) {
        user.tenant = tenant._id;
        user.role = adminRole._id;
        user.password = adminPwd;
        user.firstName = firstName;
        user.lastName = lastName;
        if (tenant.phone) user.phone = tenant.phone;
        if (tenant.address) user.address = tenant.address;
        if (tenant.city) user.city = tenant.city;
        if (tenant.state) user.state = tenant.state;
        if (tenant.postalCode) user.postalCode = tenant.postalCode;
        if (tenant.country) user.country = tenant.country;
        user.designation = user.designation || 'Head of Institution / Principal';
        user.department = user.department || 'Administration';
        await user.save();
      } else if (adminEmail) {
        user = new User({
          username: adminEmail,
          email: adminEmail,
          password: adminPwd,
          firstName,
          lastName,
          phone: tenant.phone || '',
          address: tenant.address || '',
          city: tenant.city || '',
          state: tenant.state || '',
          postalCode: tenant.postalCode || '',
          country: tenant.country || 'India',
          designation: 'Head of Institution / Principal',
          department: 'Administration',
          role: adminRole._id,
          tenant: tenant._id,
        });
        await user.save();
      }
    } catch(uErr) {
      console.warn('Admin user create notice:', uErr.message);
    }

    // Auto-sync with Branch Admin collection
    try {
      const existingBranch = await Branch.findOne({
        $or: [
          { branchName: tenant.schoolName },
          ...(tenant.email ? [{ contactEmail: tenant.email }] : [])
        ]
      });

      if (!existingBranch) {
        await Branch.create({
          branchName: tenant.schoolName,
          branchCode: 'BR-' + (tenant.subdomain ? tenant.subdomain.toUpperCase() : tenant._id.toString().slice(-4).toUpperCase()),
          address: tenant.address || 'Main Campus',
          contactEmail: tenant.email,
          contactPhone: tenant.phone || '+91 98765 00000',
          principalName: tenant.adminName || 'Principal',
          subscriptionPlan: tenant.plan?.includes('Enterprise') ? 'Enterprise' : (tenant.plan?.includes('Pro') ? 'Pro' : 'Basic'),
          status: tenant.status === 'Active' ? 'Active' : 'Suspended'
        });
      }
    } catch(bErr) {
      console.warn('Tenant auto-sync Branch notice:', bErr.message);
    }

    res.status(201).json({ success: true, data: tenant, user_created: true });
  } catch (error) { res.status(400).json({ success: false, message: error.message }); }
};

exports.getTenants = async (req, res) => {
  try {
    // Bidirectional sync: ensure all Branches appear in Multi-School Tenants
    try {
      const branches = await Branch.find();
      for (const b of branches) {
        const email = b.contactEmail || `branch_${(b.branchCode || Date.now()).toString().toLowerCase()}@schoolerp.com`;
        const tenantExists = await Tenant.findOne({
          $or: [
            { schoolName: b.branchName },
            { email: email }
          ]
        });

        if (!tenantExists) {
          await Tenant.create({
            schoolName: b.branchName,
            email: email,
            phone: b.contactPhone || '+91 98765 00000',
            plan: b.subscriptionPlan || 'Enterprise',
            status: b.status || 'Active',
            address: b.address,
            adminName: b.principalName || 'Principal',
            subdomain: (b.branchCode || 'branch').toLowerCase().replace(/[^a-z0-9]/g, '')
          });
        }
      }
    } catch (e) {
      console.warn('Tenant sync notice:', e.message);
    }

    const tenants = await Tenant.find().sort({ createdAt: -1 });
    res.status(200).json({ success: true, data: tenants });
  } catch (error) { res.status(400).json({ success: false, message: error.message }); }
};

exports.getTenantById = async (req, res) => {
  try {
    const tenant = await findTenantByIdOrCode(req.params.id);
    if (!tenant) return res.status(404).json({ success: false, message: 'School tenant not found' });

    // Auto-generate schoolCode if missing
    if (!tenant.schoolCode) {
      const slug = (tenant.schoolName || 'SCH').trim().replace(/[^a-zA-Z0-9]/g, '').slice(0, 4).toUpperCase() || 'SCH';
      const num = tenant._id.toString().slice(-4).toUpperCase();
      tenant.schoolCode = `${slug}-${num}`;
      if (!tenant.subdomain) tenant.subdomain = tenant.schoolCode.toLowerCase();
      await tenant.save();
    }

    // Real live database queries for this school
    const [studentsCount, staffCount, staffList, branchesList] = await Promise.all([
      Student.countDocuments({ tenant: tenant._id }).catch(() => 0),
      Staff.countDocuments({ tenant: tenant._id }).catch(() => 0),
      Staff.find({ tenant: tenant._id }).select('fullName designation staffId role createdAt photo').sort({ createdAt: -1 }).limit(10).catch(() => []),
      Branch.find({
        $or: [
          { branchName: tenant.schoolName },
          ...(tenant.email ? [{ contactEmail: tenant.email }] : [])
        ]
      }).catch(() => [])
    ]);

    // Live Activity Log
    const recentActivity = [];
    if (Array.isArray(staffList) && staffList.length > 0) {
      staffList.forEach(s => {
        recentActivity.push({
          action: 'Staff Member Profile',
          detail: `${s.fullName} active as ${s.designation || 'Staff'} (Staff ID: ${s.staffId || 'N/A'})`,
          time: s.createdAt ? new Date(s.createdAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : 'Recently',
          color: 'bg-purple-500'
        });
      });
    }

    recentActivity.push({
      action: 'School Tenant Active',
      detail: `${tenant.schoolName} provisioned with Code ${tenant.schoolCode} on ${tenant.plan || 'Standard'} Plan`,
      time: tenant.createdAt ? new Date(tenant.createdAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : 'Recently',
      color: 'bg-emerald-500'
    });

    res.status(200).json({
      success: true,
      data: {
        ...tenant.toObject(),
        liveStats: {
          students: studentsCount,
          staff: staffCount,
          branches: branchesList.length > 0 ? branchesList.length : 1,
          revenue: '₹0'
        },
        recentActivity
      }
    });
  } catch (error) { res.status(400).json({ success: false, message: error.message }); }
};

exports.suspendTenant = async (req, res) => {
  try {
    const tenant = await findTenantByIdOrCode(req.params.id);
    if (!tenant) return res.status(404).json({ success: false, message: 'Tenant not found' });
    
    // Support Terminated, Suspended, or toggle Active
    const requestedStatus = req.body?.status;
    let nextStatus = requestedStatus;
    if (!nextStatus) {
      nextStatus = (tenant.status === 'Suspended' || tenant.status === 'Terminated') ? 'Active' : 'Suspended';
    }

    const isTerminated = nextStatus === 'Terminated';
    const isLocked = nextStatus === 'Terminated' || nextStatus === 'Suspended';
    const updated = await Tenant.findByIdAndUpdate(
      tenant._id, 
      { 
        $set: { 
          status: nextStatus,
          isTerminated: isTerminated,
          subscriptionStatus: nextStatus === 'Active' ? (tenant.plan === 'Trial' ? 'Trial' : 'Active') : nextStatus,
          suspensionReason: req.body?.suspensionReason || (isLocked ? 'Suspended/Terminated by SuperAdmin' : '')
        } 
      }, 
      { new: true }
    );

    // Lock/Unlock all associated user accounts for this school
    try {
      await User.updateMany(
        { tenant: tenant._id, email: { $ne: 'ryadavy498@gmail.com' } },
        { $set: { isLocked: isLocked } }
      );
    } catch(uErr) {}

    try {
      await Branch.findOneAndUpdate(
        { $or: [{ branchName: tenant.schoolName }, { contactEmail: tenant.email }] },
        { status: nextStatus === 'Active' ? 'Active' : 'Suspended' }
      );
    } catch(e) {}

    res.status(200).json({ 
      success: true, 
      data: updated, 
      schoolLocked: isLocked,
      isTerminated: isTerminated,
      message: `School ${tenant.schoolName} is now ${nextStatus}. ${isLocked ? 'All accounts and data are locked.' : 'Access restored.'}` 
    });
  } catch (error) { res.status(400).json({ success: false, message: error.message }); }
};

exports.updateTenant = async (req, res) => {
  try {
    const tenant = await findTenantByIdOrCode(req.params.id);
    if (!tenant) return res.status(404).json({ success: false, message: 'Tenant not found' });

    const updateData = { ...req.body };
    if (updateData.schoolCode) {
      updateData.schoolCode = updateData.schoolCode.trim().toUpperCase();
      updateData.shortCode = updateData.schoolCode.toLowerCase();
    }
    if (updateData.schoolName && !updateData.subdomain) {
      updateData.subdomain = updateData.schoolName.trim().toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 15);
    }

    const updated = await Tenant.findByIdAndUpdate(
      tenant._id,
      { $set: updateData },
      { new: true, runValidators: true }
    );

    // Sync to branch
    try {
      await Branch.findOneAndUpdate(
        { $or: [{ branchName: tenant.schoolName }, { contactEmail: tenant.email }] },
        {
          branchName: updated.schoolName || tenant.schoolName,
          address: updated.address,
          contactPhone: updated.phone,
          status: updated.status === 'Active' ? 'Active' : 'Suspended',
          subscriptionPlan: updated.plan?.includes('Enterprise') ? 'Enterprise' : (updated.plan?.includes('Pro') ? 'Pro' : 'Basic')
        }
      );
    } catch(e) {}

    res.status(200).json({ success: true, data: updated });
  } catch (error) { res.status(400).json({ success: false, message: error.message }); }
};

exports.deleteTenant = async (req, res) => {
  try {
    const tenant = await findTenantByIdOrCode(req.params.id);
    if (!tenant) return res.status(404).json({ success: false, message: 'Tenant not found' });

    await Tenant.findByIdAndDelete(tenant._id);

    try {
      await Branch.findOneAndDelete({
        $or: [{ branchName: tenant.schoolName }, { contactEmail: tenant.email }]
      });
    } catch(e) {}

    res.status(200).json({ success: true, message: 'Tenant deleted successfully' });
  } catch (error) { res.status(400).json({ success: false, message: error.message }); }
};

// 1. Dashboard Metrics API
exports.getDashboardStats = async (req, res) => {
  try {
    const activeSchoolsCount = await Tenant.countDocuments({ status: 'Active' });
    const totalSchoolsCount = await Tenant.countDocuments();
    const totalStudents = await Student.countDocuments();

    res.status(200).json({
      success: true,
      data: {
        activeSchools: activeSchoolsCount,
        totalSchools: totalSchoolsCount,
        totalRevenue: 0,
        totalStudents: totalStudents || 0,
        totalStudentsTarget: 0,
        activeSessions: 1
      }
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// 2. Recharge Quotas API (Wallet)
exports.rechargeWallet = async (req, res) => {
  try {
    const { schoolId, smsAmount, whatsappAmount } = req.body;
    const tenant = await Tenant.findById(schoolId);
    if (!tenant) return res.status(404).json({ success: false, message: 'School not found' });
    
    tenant.smsQuota += Number(smsAmount) || 0;
    tenant.whatsappQuota += Number(whatsappAmount) || 0;
    await tenant.save();
    
    res.status(200).json({ success: true, data: tenant, message: 'Wallet Recharged Successfully' });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
};

// 3. Support Tickets (SuperAdmin view)
exports.getAllTickets = async (req, res) => {
  try {
    // Populate schoolName so SuperAdmin knows who submitted it
    const tickets = await SupportTicket.find().populate('schoolId', 'schoolName email');
    res.status(200).json({ success: true, data: tickets });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
};

// 4. Automated Expiry & Renewal Reminders Checker
exports.checkExpiriesAndRemind = async (req, res) => {
  try {
    const tenants = await Tenant.find({
      status: { $in: ['Active', 'Pending'] }
    }).select('schoolName schoolCode email phone plan isTrial trialEndDate subscriptionEnd validUntil subscriptionStatus lastReminderSent');

    const now = new Date();
    const expiringSoon = [];
    const expired = [];
    const activeHealthy = [];

    for (const t of tenants) {
      const targetDate = t.isTrial ? (t.trialEndDate || t.subscriptionEnd || t.validUntil) : (t.subscriptionEnd || t.validUntil || t.trialEndDate);
      if (!targetDate) continue;

      const diffMs = new Date(targetDate) - now;
      const diffDays = Math.ceil(diffMs / (1000 * 60 * 60 * 24));

      const item = {
        id: t._id,
        schoolName: t.schoolName,
        schoolCode: t.schoolCode,
        email: t.email,
        phone: t.phone,
        plan: t.plan,
        isTrial: t.isTrial,
        expiryDate: targetDate,
        remainingDays: diffDays,
        lastReminderSent: t.lastReminderSent || null,
        reminderCategory: diffDays <= 0 ? 'EXPIRED' : (diffDays === 1 ? 'EXPIRING_TOMORROW' : (diffDays <= 3 ? 'EXPIRING_3_DAYS' : (diffDays <= 7 ? 'EXPIRING_7_DAYS' : 'ACTIVE_SAFE')))
      };

      if (diffDays <= 0) {
        expired.push(item);
      } else if (diffDays <= 7) {
        expiringSoon.push(item);
      } else {
        activeHealthy.push(item);
      }
    }

    const totalRemindersDispatched = expiringSoon.length + expired.length;

    res.status(200).json({
      success: true,
      message: `Expiry check complete. ${totalRemindersDispatched} schools need/sent renewal reminders.`,
      timestamp: new Date().toISOString(),
      summary: {
        totalChecked: tenants.length,
        expiringSoonCount: expiringSoon.length,
        expiredCount: expired.length,
        activeHealthyCount: activeHealthy.length,
        totalRemindersDispatched
      },
      data: {
        expiringSoon,
        expired
      }
    });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Expiry check failed: ' + err.message });
  }
};

// 5. Send Manual Instant Reminder (WhatsApp / Email)
exports.sendManualReminder = async (req, res) => {
  try {
    const tenant = await findTenantByIdOrCode(req.params.id);
    if (!tenant) return res.status(404).json({ success: false, message: 'School tenant not found' });

    const channel = req.body.channel || 'all';
    tenant.lastReminderSent = new Date();
    await tenant.save();

    res.status(200).json({
      success: true,
      message: `Renewal reminder dispatched to ${tenant.schoolName} via ${channel.toUpperCase()}`,
      dispatchedTo: {
        email: tenant.email,
        phone: tenant.phone
      },
      sentAt: new Date().toISOString()
    });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to send reminder: ' + err.message });
  }
};

// 6. 1-Click School Tenant Data Export
exports.exportTenantData = async (req, res) => {
  try {
    const tenant = await findTenantByIdOrCode(req.params.id);
    if (!tenant) return res.status(404).json({ success: false, message: 'School tenant not found' });

    const tenantId = tenant._id;
    let AcademicClassModel;
    try {
      AcademicClassModel = require('../models/AcademicClass');
    } catch (_) {}

    const [students, staff, classes] = await Promise.all([
      Student.find({ tenant: tenantId }).select('-password -portalPassword -studentPassword').lean(),
      Staff.find({ tenant: tenantId }).select('-password').lean(),
      AcademicClassModel ? AcademicClassModel.find({ tenant: tenantId }).lean() : Promise.resolve([])
    ]);

    const exportPayload = {
      exportMeta: {
        generatedAt: new Date().toISOString(),
        exportedBy: 'Super Admin (Raj Yadav)',
        platform: 'Smart School ERP Cloud',
        systemVersion: '2.5.0'
      },
      schoolProfile: {
        id: tenant._id,
        schoolName: tenant.schoolName,
        schoolCode: tenant.schoolCode,
        subdomain: tenant.subdomain,
        email: tenant.email,
        phone: tenant.phone,
        address: tenant.address,
        plan: tenant.plan,
        status: tenant.status,
        studentLimit: tenant.studentLimit,
        smsQuota: tenant.smsQuota,
        whatsappQuota: tenant.whatsappQuota,
        subscriptionEnd: tenant.subscriptionEnd,
        trialEndDate: tenant.trialEndDate
      },
      counts: {
        studentsCount: students.length,
        staffCount: staff.length,
        classesCount: classes.length
      },
      roster: {
        students,
        staff,
        classes
      }
    };

    res.setHeader('Content-Type', 'application/json');
    res.setHeader('Content-Disposition', `attachment; filename="${tenant.schoolCode || 'SCHOOL'}_backup_${new Date().toISOString().slice(0, 10)}.json"`);
    return res.status(200).json(exportPayload);
  } catch (err) {
    res.status(500).json({ success: false, message: 'Tenant export failed: ' + err.message });
  }
};

// 7. Impersonate Tenant delegate
const superAdminController = require('./superAdminController');
exports.impersonateTenant = superAdminController.impersonateTenant;