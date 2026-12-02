const {
  Department,
  Designation,
  LeaveType,
  StaffLoan,
  SalaryTemplate,
  StaffSalary,
  AppraisalCycle,
  AppraisalCriterion,
  StaffAppraisal,
  StaffAttendance
} = require('../models/HR');
const Staff = require('../models/Staff');
const Leave = require('../models/Leave');
const Payroll = require('../models/Payroll');
const { isFullAdmin, hasPermission } = require('../utils/permissionUtils');

async function findSelfStaff(user) {
  if (!user?.email) return null;
  const escaped = String(user.email).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return Staff.findOne({ email: { $regex: new RegExp(`^${escaped}$`, 'i') } }).select('_id staffId fullName');
}

// ======================== DASHBOARD STATS ========================
exports.getHRDashboardStats = async (req, res, next) => {
  try {
    const totalStaff = await Staff.countDocuments();
    const departmentsCount = await Department.countDocuments({ status: 'Active' });
    const designationsCount = await Designation.countDocuments({ status: 'Active' });
    const pendingLeaves = await Leave.countDocuments({ status: 'Pending' });
    const approvedLeaves = await Leave.countDocuments({ status: 'Approved' });
    const activeLoans = await StaffLoan.countDocuments({ status: { $in: ['Approved', 'Active'] } });

    // Loan total sum
    const loansAgg = await StaffLoan.aggregate([
      { $match: { status: { $in: ['Approved', 'Active'] } } },
      { $group: { _id: null, total: { $sum: '$remainingAmount' } } }
    ]);
    const totalLoanBalance = loansAgg[0]?.total || 0;

    // Monthly payroll estimate from actual staff salary configurations or payroll records
    let monthlyPayrollEstimate = 0;
    try {
      const salaries = await StaffSalary.find();
      if (salaries.length > 0) {
        monthlyPayrollEstimate = salaries.reduce((sum, s) => sum + (Number(s.netSalary || s.basicSalary) || 0), 0);
      }
    } catch (_) {}

    // Attendance rate calculation from actual Staff Attendance records
    let attendanceRate = '0%';
    try {
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const todayLogs = await StaffAttendance.find({ date: { $gte: today } });
      if (todayLogs.length > 0) {
        const present = todayLogs.filter(a => a.status === 'Present').length;
        attendanceRate = ((present / todayLogs.length) * 100).toFixed(1) + '%';
      }
    } catch (_) {}

    // Recent Staff
    const recentStaff = await Staff.find()
      .sort({ createdAt: -1 })
      .limit(6)
      .select('fullName staffId designation department email phone');

    // Recent Leaves
    const recentLeaves = await Leave.find()
      .populate('staffId', 'fullName staffId designation')
      .sort({ createdAt: -1 })
      .limit(6);

    // Department Distribution - real count per department from Staff collection
    const departmentList = await Department.find({ status: 'Active' }).select('name');
    const deptChart = await Promise.all(departmentList.map(async d => {
      const count = await Staff.countDocuments({ department: d.name });
      return {
        name: d.name,
        staffCount: count
      };
    }));

    // Leave Status Breakdown
    const leaveStatusData = [
      { name: 'Pending', count: pendingLeaves },
      { name: 'Approved', count: approvedLeaves },
      { name: 'Rejected', count: await Leave.countDocuments({ status: 'Rejected' }) }
    ];

    res.status(200).json({
      success: true,
      data: {
        stats: {
          totalStaff,
          departmentsCount,
          designationsCount,
          pendingLeaves,
          approvedLeaves,
          activeLoans,
          totalLoanBalance,
          monthlyPayrollEstimate,
          attendanceRate
        },
        deptChart,
        leaveStatusData,
        recentStaff,
        recentLeaves
      }
    });
  } catch (error) { next(error); }
};

// ======================== DEPARTMENTS CRUD ========================
exports.getDepartments = async (req, res, next) => {
  try {
    const departments = await Department.find().sort({ name: 1 });
    // Update live staff counts from Staff collection
    for (const d of departments) {
      const count = await Staff.countDocuments({ department: d.name });
      if (d.staffCount !== count) {
        d.staffCount = count;
        await d.save();
      }
    }
    res.status(200).json({ success: true, count: departments.length, data: departments });
  } catch (error) { next(error); }
};

exports.createDepartment = async (req, res, next) => {
  try {
    const dept = await Department.create(req.body);
    res.status(201).json({ success: true, data: dept });
  } catch (error) { next(error); }
};

exports.updateDepartment = async (req, res, next) => {
  try {
    const dept = await Department.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!dept) return res.status(404).json({ success: false, message: 'Department not found' });
    res.status(200).json({ success: true, data: dept });
  } catch (error) { next(error); }
};

exports.deleteDepartment = async (req, res, next) => {
  try {
    const dept = await Department.findByIdAndDelete(req.params.id);
    if (!dept) return res.status(404).json({ success: false, message: 'Department not found' });
    res.status(200).json({ success: true, message: 'Department deleted successfully' });
  } catch (error) { next(error); }
};

// ======================== DESIGNATIONS CRUD ========================
exports.getDesignations = async (req, res, next) => {
  try {
    const designations = await Designation.find().sort({ name: 1 });
    for (const desig of designations) {
      const count = await Staff.countDocuments({ designation: desig.name });
      if (desig.staffCount !== count) {
        desig.staffCount = count;
        await desig.save();
      }
    }
    res.status(200).json({ success: true, count: designations.length, data: designations });
  } catch (error) { next(error); }
};

exports.createDesignation = async (req, res, next) => {
  try {
    const desig = await Designation.create(req.body);
    res.status(201).json({ success: true, data: desig });
  } catch (error) { next(error); }
};

exports.updateDesignation = async (req, res, next) => {
  try {
    const desig = await Designation.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!desig) return res.status(404).json({ success: false, message: 'Designation not found' });
    res.status(200).json({ success: true, data: desig });
  } catch (error) { next(error); }
};

exports.deleteDesignation = async (req, res, next) => {
  try {
    const desig = await Designation.findByIdAndDelete(req.params.id);
    if (!desig) return res.status(404).json({ success: false, message: 'Designation not found' });
    res.status(200).json({ success: true, message: 'Designation deleted successfully' });
  } catch (error) { next(error); }
};

// ======================== LEAVE TYPES CRUD ========================
exports.getLeaveTypes = async (req, res, next) => {
  try {
    const types = await LeaveType.find().sort({ name: 1 });
    res.status(200).json({ success: true, count: types.length, data: types });
  } catch (error) { next(error); }
};

exports.createLeaveType = async (req, res, next) => {
  try {
    const type = await LeaveType.create(req.body);
    res.status(201).json({ success: true, data: type });
  } catch (error) { next(error); }
};

exports.updateLeaveType = async (req, res, next) => {
  try {
    const type = await LeaveType.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!type) return res.status(404).json({ success: false, message: 'Leave type not found' });
    res.status(200).json({ success: true, data: type });
  } catch (error) { next(error); }
};

exports.deleteLeaveType = async (req, res, next) => {
  try {
    const type = await LeaveType.findByIdAndDelete(req.params.id);
    if (!type) return res.status(404).json({ success: false, message: 'Leave type not found' });
    res.status(200).json({ success: true, message: 'Leave type deleted successfully' });
  } catch (error) { next(error); }
};

// ======================== LEAVES MANAGEMENT ========================
exports.getLeaves = async (req, res, next) => {
  try {
    const { status, applicantType } = req.query;
    let query = {};
    if (status && status !== 'All') query.status = status;
    if (applicantType && applicantType !== 'All') query.applicantType = applicantType;

    const canViewAllHr = isFullAdmin(req.user) || hasPermission(req.user, 'hr', 'view') || hasPermission(req.user, 'leaves', 'view');
    if (!canViewAllHr) {
      const selfStaff = await findSelfStaff(req.user);
      if (selfStaff) {
        query.staffId = selfStaff._id;
      } else {
        return res.status(200).json({ success: true, count: 0, data: [] });
      }
    }

    const leaves = await Leave.find(query)
      .populate('staffId', 'fullName staffId designation department phone')
      .populate('studentId', 'firstName lastName rollNumber')
      .sort({ createdAt: -1 });

    res.status(200).json({ success: true, count: leaves.length, data: leaves });
  } catch (error) { next(error); }
};

exports.applyLeave = async (req, res, next) => {
  try {
    const payload = { ...req.body };
    const canManageHr = isFullAdmin(req.user) || hasPermission(req.user, 'hr', 'create') || hasPermission(req.user, 'leaves', 'approve');
    if (!canManageHr) {
      const selfStaff = await findSelfStaff(req.user);
      if (selfStaff) {
        if (payload.staffId && String(payload.staffId) !== String(selfStaff._id)) {
          return res.status(403).json({ success: false, message: 'Forbidden: You can only apply leave for yourself.' });
        }
        payload.staffId = selfStaff._id;
      }
      // Prevent applicants from self-approving via POST body
      payload.status = 'Pending';
    }
    const leave = await Leave.create(payload);
    res.status(201).json({ success: true, data: leave });
  } catch (error) { next(error); }
};

exports.approveLeave = async (req, res, next) => {
  try {
    const { remarks } = req.body;
    const leave = await Leave.findByIdAndUpdate(
      req.params.id,
      { status: 'Approved', remarks: remarks || 'Approved by HR Administrator' },
      { new: true }
    );
    if (!leave) return res.status(404).json({ success: false, message: 'Leave not found' });
    res.status(200).json({ success: true, data: leave });
  } catch (error) { next(error); }
};

exports.rejectLeave = async (req, res, next) => {
  try {
    const { remarks } = req.body;
    const leave = await Leave.findByIdAndUpdate(
      req.params.id,
      { status: 'Rejected', remarks: remarks || 'Rejected by HR Administrator' },
      { new: true }
    );
    if (!leave) return res.status(404).json({ success: false, message: 'Leave not found' });
    res.status(200).json({ success: true, data: leave });
  } catch (error) { next(error); }
};

// ======================== SALARY TEMPLATES CRUD ========================
exports.getSalaryTemplates = async (req, res, next) => {
  try {
    const templates = await SalaryTemplate.find().sort({ createdAt: -1 });
    res.status(200).json({ success: true, count: templates.length, data: templates });
  } catch (error) { next(error); }
};

exports.createSalaryTemplate = async (req, res, next) => {
  try {
    const data = { ...req.body };
    const allowancesSum = (data.allowances || []).reduce((acc, a) => acc + Number(a.amount || 0), 0);
    const deductionsSum = (data.deductions || []).reduce((acc, d) => acc + Number(d.amount || 0), 0);
    const basic = Number(data.basicSalary || 0);

    data.grossSalary = basic + allowancesSum;
    data.totalDeductions = deductionsSum;
    data.netSalary = data.grossSalary - deductionsSum;

    const template = await SalaryTemplate.create(data);
    res.status(201).json({ success: true, data: template });
  } catch (error) { next(error); }
};

exports.updateSalaryTemplate = async (req, res, next) => {
  try {
    const data = { ...req.body };
    const allowancesSum = (data.allowances || []).reduce((acc, a) => acc + Number(a.amount || 0), 0);
    const deductionsSum = (data.deductions || []).reduce((acc, d) => acc + Number(d.amount || 0), 0);
    const basic = Number(data.basicSalary || 0);

    data.grossSalary = basic + allowancesSum;
    data.totalDeductions = deductionsSum;
    data.netSalary = data.grossSalary - deductionsSum;

    const template = await SalaryTemplate.findByIdAndUpdate(req.params.id, data, { new: true });
    if (!template) return res.status(404).json({ success: false, message: 'Template not found' });
    res.status(200).json({ success: true, data: template });
  } catch (error) { next(error); }
};

exports.deleteSalaryTemplate = async (req, res, next) => {
  try {
    const template = await SalaryTemplate.findByIdAndDelete(req.params.id);
    if (!template) return res.status(404).json({ success: false, message: 'Template not found' });
    res.status(200).json({ success: true, message: 'Template deleted' });
  } catch (error) { next(error); }
};

// ======================== STAFF SALARY CONFIG ========================
exports.getStaffSalary = async (req, res, next) => {
  try {
    const salary = await StaffSalary.findOne({ staff: req.params.staffId }).populate('template');
    res.status(200).json({ success: true, data: salary });
  } catch (error) { next(error); }
};

exports.setStaffSalary = async (req, res, next) => {
  try {
    const staffId = req.params.staffId;
    const staffDoc = await Staff.findById(staffId);
    if (!staffDoc) return res.status(404).json({ success: false, message: 'Staff not found' });

    const payload = {
      ...req.body,
      staff: staffId,
      staffName: staffDoc.fullName
    };

    const salary = await StaffSalary.findOneAndUpdate(
      { staff: staffId },
      payload,
      { new: true, upsert: true }
    );
    res.status(200).json({ success: true, data: salary });
  } catch (error) { next(error); }
};

// ======================== STAFF LOANS CRUD ========================
exports.getStaffLoans = async (req, res, next) => {
  try {
    const { status, staff, employeeCode, staffName, type } = req.query;
    let query = {};
    if (status && status !== 'All') query.status = status;
    if (staff) query.staff = staff;
    if (employeeCode) query.employeeCode = employeeCode;
    if (staffName) query.staffName = new RegExp(staffName, 'i');
    if (type && type !== 'All') query.type = type;

    const canViewAllHr = isFullAdmin(req.user) || hasPermission(req.user, 'hr', 'view') || hasPermission(req.user, 'payroll', 'view');
    if (!canViewAllHr) {
      const selfStaff = await findSelfStaff(req.user);
      if (selfStaff) {
        query.staff = selfStaff._id;
      } else {
        return res.status(200).json({
          success: true,
          count: 0,
          data: [],
          stats: { activeLoanAmount: 0, remainingBalance: 0, monthlyEmiDeduction: 0 }
        });
      }
    }

    const loans = await StaffLoan.find(query).populate('staff', 'fullName staffId designation').sort({ createdAt: -1 });

    // Calculate aggregated stats
    const activeLoans = loans.filter(l => ['Approved', 'Active'].includes(l.status));
    const activeLoanAmount = activeLoans.reduce((sum, l) => sum + (Number(l.amount) || 0), 0);
    const remainingBalance = activeLoans.reduce((sum, l) => sum + (Number(l.remainingAmount ?? l.amount) || 0), 0);
    const monthlyEmiDeduction = activeLoans.reduce((sum, l) => sum + (Number(l.monthlyDeduction) || 0), 0);

    res.status(200).json({ 
      success: true, 
      count: loans.length, 
      data: loans,
      stats: {
        activeLoanAmount,
        remainingBalance,
        monthlyEmiDeduction
      }
    });
  } catch (error) { next(error); }
};

exports.createStaffLoan = async (req, res, next) => {
  try {
    const data = { ...req.body };
    const repaymentMonths = Number(data.duration || data.repaymentMonths || 12);
    data.repaymentMonths = repaymentMonths;
    data.amount = Number(data.amount);
    data.remainingAmount = Number(data.remainingAmount !== undefined ? data.remainingAmount : data.amount);
    data.monthlyDeduction = Number(data.monthlyDeduction || Math.round(data.amount / repaymentMonths));
    data.purpose = data.purpose || data.reason || 'Personal Emergency';
    data.reason = data.reason || data.purpose;
    data.type = data.type || 'Loan';
    data.status = data.status || 'Pending';

    // If staff is not provided or employeeCode provided, try to find Staff
    if (!data.staff && data.employeeCode) {
      const Staff = require('../models/Staff');
      const staffMember = await Staff.findOne({ staffId: data.employeeCode });
      if (staffMember) {
        data.staff = staffMember._id;
        data.staffName = data.staffName || staffMember.fullName;
      }
    } else if (data.staff && !data.staffName) {
      const Staff = require('../models/Staff');
      const staffMember = await Staff.findById(data.staff);
      if (staffMember) {
        data.staffName = staffMember.fullName;
        data.employeeCode = data.employeeCode || staffMember.staffId;
      }
    }

    if (!data.staffName) {
      data.staffName = 'Staff Member';
      data.employeeCode = data.employeeCode || '';
    }

    // Generate schedule
    if (!data.repaymentSchedule || data.repaymentSchedule.length === 0) {
      const schedule = [];
      const startDate = data.disbursementDate ? new Date(data.disbursementDate) : new Date();
      const emiAmount = Math.round((data.amount / repaymentMonths) * 100) / 100;

      for (let i = 0; i < repaymentMonths; i++) {
        const dueDateObj = new Date(startDate);
        dueDateObj.setMonth(dueDateObj.getMonth() + i + 1);
        const day = dueDateObj.getDate();
        const monthShort = dueDateObj.toLocaleDateString('en-US', { month: 'short' });
        const year = dueDateObj.getFullYear();

        schedule.push({
          installmentNumber: i + 1,
          month: `Month ${i + 1}`,
          dueDate: `${day} ${monthShort}, ${year}`,
          emi: emiAmount,
          status: 'Upcoming'
        });
      }
      data.repaymentSchedule = schedule;
    }

    const loan = await StaffLoan.create(data);
    res.status(201).json({ success: true, data: loan });
  } catch (error) { next(error); }
};

exports.updateLoanStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    const loan = await StaffLoan.findByIdAndUpdate(req.params.id, { status }, { new: true });
    if (!loan) return res.status(404).json({ success: false, message: 'Loan not found' });
    res.status(200).json({ success: true, data: loan });
  } catch (error) { next(error); }
};

exports.deleteStaffLoan = async (req, res, next) => {
  try {
    const loan = await StaffLoan.findByIdAndDelete(req.params.id);
    if (!loan) return res.status(404).json({ success: false, message: 'Loan not found' });
    res.status(200).json({ success: true, message: 'Loan deleted' });
  } catch (error) { next(error); }
};

// ======================== APPRAISALS ========================
exports.getAppraisalCycles = async (req, res, next) => {
  try {
    const cycles = await AppraisalCycle.find().sort({ createdAt: -1 });
    res.status(200).json({ success: true, count: cycles.length, data: cycles });
  } catch (error) { next(error); }
};

exports.createAppraisalCycle = async (req, res, next) => {
  try {
    const cycle = await AppraisalCycle.create(req.body);
    res.status(201).json({ success: true, data: cycle });
  } catch (error) { next(error); }
};

exports.getAppraisalCriteria = async (req, res, next) => {
  try {
    const criteria = await AppraisalCriterion.find().sort({ createdAt: 1 });
    res.status(200).json({ success: true, count: criteria.length, data: criteria });
  } catch (error) { next(error); }
};

exports.createAppraisalCriterion = async (req, res, next) => {
  try {
    const criterion = await AppraisalCriterion.create(req.body);
    res.status(201).json({ success: true, data: criterion });
  } catch (error) { next(error); }
};

exports.getAppraisals = async (req, res, next) => {
  try {
    const appraisals = await StaffAppraisal.find().populate('staff cycle').sort({ createdAt: -1 });
    res.status(200).json({ success: true, count: appraisals.length, data: appraisals });
  } catch (error) { next(error); }
};

exports.createAppraisal = async (req, res, next) => {
  try {
    const appraisal = await StaffAppraisal.create(req.body);
    res.status(201).json({ success: true, data: appraisal });
  } catch (error) { next(error); }
};
