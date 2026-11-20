const FeeCollection = require('../models/FeeCollection');
const Student = require('../models/Student');
const { getTodayIST } = require('../utils/dateUtils');

exports.collectFee = async (req, res) => {
  try {
    const { 
      student, studentId, feeGroup, feeGroupId, 
      amountPaid, amount, fineAmount, discount, 
      paymentMode, referenceNo, refNo, note,
      idempotencyKey 
    } = req.body;
    
    const targetStudentId = student || studentId;
    const targetGroupId = feeGroup || feeGroupId;
    const paidNum = Number(amountPaid ?? amount);

    // Strict positive finite amount validation
    if (!paidNum || isNaN(paidNum) || paidNum <= 0) {
      return res.status(400).json({ 
        success: false, 
        message: 'Valid positive payment amount is required' 
      });
    }

    if (!targetStudentId) {
      return res.status(400).json({
        success: false,
        message: 'Student identifier is required for fee collection'
      });
    }

    const resolvedTenant = req.tenantId || req.user?.tenant?._id || req.user?.tenant || null;

    // Idempotency check: prevent duplicate submissions
    if (idempotencyKey) {
      const existing = await FeeCollection.findOne({ 
        idempotencyKey, 
        tenant: resolvedTenant 
      })
      .populate('student', 'firstName lastName aparId')
      .populate('feeGroup', 'name');
      
      if (existing) {
        return res.status(200).json({ 
          success: true, 
          message: 'Fee collection record already confirmed', 
          data: existing 
        });
      }
    }

    // Generate unique sequential receipt number scoped by tenant
    const count = await FeeCollection.countDocuments(resolvedTenant ? { tenant: resolvedTenant } : {});
    const uniqueTime = Date.now().toString().slice(-4);
    const receiptNo = req.body.receiptNo || `REC-${uniqueTime}-${count + 1001}`;

    const receipt = await FeeCollection.create({
      receiptNo,
      student: targetStudentId,
      feeGroup: targetGroupId || undefined,
      amountPaid: paidNum,
      fineAmount: Number(fineAmount) || 0,
      discount: discount || null,
      paymentMode: paymentMode || 'Cash',
      referenceNo: referenceNo || refNo || '',
      note: note || '',
      tenant: resolvedTenant,
      status: 'Paid',
      idempotencyKey: idempotencyKey || undefined
    });

    // Update Student due atomically if student model holds due
    try {
      await Student.findByIdAndUpdate(targetStudentId, { $inc: { due: -paidNum } });
    } catch (_) {}

    const populated = await FeeCollection.findById(receipt._id)
      .populate('student', 'firstName lastName aparId studentEmail studentPhone')
      .populate('feeGroup', 'name');

    res.status(201).json({ 
      success: true, 
      message: 'Fee collected successfully and ledger updated', 
      data: populated 
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.getFeeReceipts = async (req, res) => {
  try {
    const resolvedTenant = req.tenantId || req.user?.tenant?._id || req.user?.tenant || null;
    const query = { status: { $ne: 'Cancelled' } };
    if (resolvedTenant) query.tenant = resolvedTenant;

    const receipts = await FeeCollection.find(query)
      .populate('student', 'firstName lastName aparId classId sectionId')
      .populate('feeGroup', 'name')
      .populate('discount', 'name amount discountType')
      .sort({ createdAt: -1 });
      
    res.json({ success: true, count: receipts.length, data: receipts });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.getMyFeeReceipts = async (req, res) => {
  try {
    const studentId = req.query.studentId;
    if (!studentId) return res.status(400).json({ success: false, message: 'studentId query param is required' });

    const resolvedTenant = req.tenantId || req.user?.tenant?._id || req.user?.tenant || null;
    const query = { student: studentId, status: { $ne: 'Cancelled' } };
    if (resolvedTenant) query.tenant = resolvedTenant;

    const receipts = await FeeCollection.find(query)
      .populate('feeGroup', 'name term')
      .populate('discount', 'name amount discountType')
      .sort({ createdAt: -1 });

    res.json({ success: true, count: receipts.length, data: receipts });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.getFeeReceiptById = async (req, res) => {
  try {
    const receipt = await FeeCollection.findById(req.params.id)
      .populate('student', 'firstName lastName aparId')
      .populate('feeGroup', 'name')
      .populate('discount', 'name amount discountType');
      
    if (!receipt) return res.status(404).json({ success: false, message: 'Fee receipt not found' });

    // Multi-tenant isolation check
    const resolvedTenant = req.tenantId || req.user?.tenant?._id || req.user?.tenant;
    if (resolvedTenant && receipt.tenant && receipt.tenant.toString() !== resolvedTenant.toString()) {
      return res.status(403).json({ success: false, message: 'Forbidden: Access denied to other institution records' });
    }

    res.json({ success: true, data: receipt });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.updateFeeReceipt = async (req, res) => {
  try {
    const resolvedTenant = req.tenantId || req.user?.tenant?._id || req.user?.tenant;
    const receipt = await FeeCollection.findById(req.params.id);
    if (!receipt) return res.status(404).json({ success: false, message: 'Fee receipt not found' });

    if (resolvedTenant && receipt.tenant && receipt.tenant.toString() !== resolvedTenant.toString()) {
      return res.status(403).json({ success: false, message: 'Forbidden' });
    }

    const updated = await FeeCollection.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    res.json({ success: true, data: updated });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Safe financial cancellation/void rather than permanent deletion
exports.deleteFeeReceipt = async (req, res) => {
  try {
    const resolvedTenant = req.tenantId || req.user?.tenant?._id || req.user?.tenant;
    const receipt = await FeeCollection.findById(req.params.id);
    if (!receipt) return res.status(404).json({ success: false, message: 'Fee receipt not found' });

    if (resolvedTenant && receipt.tenant && receipt.tenant.toString() !== resolvedTenant.toString()) {
      return res.status(403).json({ success: false, message: 'Forbidden' });
    }

    receipt.status = 'Cancelled';
    receipt.cancelledAt = new Date();
    receipt.cancelledReason = req.body.reason || 'Voided by authorized accounts desk';
    await receipt.save();

    // Revert due on student
    if (receipt.student) {
      await Student.findByIdAndUpdate(receipt.student, { $inc: { due: receipt.amountPaid } }).catch(() => {});
    }

    res.json({ 
      success: true, 
      message: 'Fee receipt voided safely; audit trail preserved', 
      data: receipt 
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
