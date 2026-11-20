const FeeGroup = require('../models/FeeGroup');

exports.createFeeGroup = async (req, res) => {
  try {
    const resolvedTenant = req.tenantId || req.user?.tenant?._id || req.user?.tenant || null;
    const feeGroup = await FeeGroup.create({
      ...req.body,
      tenant: resolvedTenant
    });
    res.status(201).json({ success: true, data: feeGroup });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.getFeeGroups = async (req, res) => {
  try {
    const resolvedTenant = req.tenantId || req.user?.tenant?._id || req.user?.tenant || null;
    const query = resolvedTenant ? { $or: [{ tenant: resolvedTenant }, { tenant: null }] } : {};
    const feeGroups = await FeeGroup.find(query).populate('feeTypes');
    res.json({ success: true, count: feeGroups.length, data: feeGroups });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.getFeeGroupById = async (req, res) => {
  try {
    const feeGroup = await FeeGroup.findById(req.params.id).populate('feeTypes');
    if (!feeGroup) return res.status(404).json({ success: false, message: 'FeeGroup not found' });
    res.json({ success: true, data: feeGroup });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.updateFeeGroup = async (req, res) => {
  try {
    const resolvedTenant = req.tenantId || req.user?.tenant?._id || req.user?.tenant;
    const existing = await FeeGroup.findById(req.params.id);
    if (!existing) return res.status(404).json({ success: false, message: 'FeeGroup not found' });

    if (resolvedTenant && existing.tenant && existing.tenant.toString() !== resolvedTenant.toString()) {
      return res.status(403).json({ success: false, message: 'Forbidden' });
    }

    const feeGroup = await FeeGroup.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true }).populate('feeTypes');
    res.json({ success: true, data: feeGroup });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.deleteFeeGroup = async (req, res) => {
  try {
    const resolvedTenant = req.tenantId || req.user?.tenant?._id || req.user?.tenant;
    const existing = await FeeGroup.findById(req.params.id);
    if (!existing) return res.status(404).json({ success: false, message: 'FeeGroup not found' });

    if (resolvedTenant && existing.tenant && existing.tenant.toString() !== resolvedTenant.toString()) {
      return res.status(403).json({ success: false, message: 'Forbidden' });
    }

    await FeeGroup.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'FeeGroup deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
