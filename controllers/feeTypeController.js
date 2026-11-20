const FeeType = require('../models/FeeType');

exports.createFeeType = async (req, res) => {
  try {
    const resolvedTenant = req.tenantId || req.user?.tenant?._id || req.user?.tenant || null;
    const feeType = await FeeType.create({
      ...req.body,
      tenant: resolvedTenant
    });
    res.status(201).json({ success: true, data: feeType });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.getFeeTypes = async (req, res) => {
  try {
    const resolvedTenant = req.tenantId || req.user?.tenant?._id || req.user?.tenant || null;
    const query = resolvedTenant ? { $or: [{ tenant: resolvedTenant }, { tenant: null }] } : {};
    const feeTypes = await FeeType.find(query).sort({ name: 1 });
    res.json({ success: true, count: feeTypes.length, data: feeTypes });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.getFeeTypeById = async (req, res) => {
  try {
    const feeType = await FeeType.findById(req.params.id);
    if (!feeType) return res.status(404).json({ success: false, message: 'FeeType not found' });
    res.json({ success: true, data: feeType });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.updateFeeType = async (req, res) => {
  try {
    const resolvedTenant = req.tenantId || req.user?.tenant?._id || req.user?.tenant;
    const existing = await FeeType.findById(req.params.id);
    if (!existing) return res.status(404).json({ success: false, message: 'FeeType not found' });

    if (resolvedTenant && existing.tenant && existing.tenant.toString() !== resolvedTenant.toString()) {
      return res.status(403).json({ success: false, message: 'Forbidden' });
    }

    const feeType = await FeeType.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    res.json({ success: true, data: feeType });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.deleteFeeType = async (req, res) => {
  try {
    const resolvedTenant = req.tenantId || req.user?.tenant?._id || req.user?.tenant;
    const existing = await FeeType.findById(req.params.id);
    if (!existing) return res.status(404).json({ success: false, message: 'FeeType not found' });

    if (resolvedTenant && existing.tenant && existing.tenant.toString() !== resolvedTenant.toString()) {
      return res.status(403).json({ success: false, message: 'Forbidden' });
    }

    await FeeType.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'FeeType deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
