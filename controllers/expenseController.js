const Expense = require('../models/Expense');
const fs = require('fs');
const path = require('path');

const deleteFileFromDisk = (relativePath) => {
  if (!relativePath) return;
  const absolutePath = path.join(__dirname, '..', relativePath);
  fs.unlink(absolutePath, (err) => {
    if (err && err.code !== 'ENOENT') console.error(`Failed to delete file: ${absolutePath}`, err);
  });
};

exports.addExpense = async (req, res, next) => {
  try {
    const expenseData = { ...req.body };
    const headId = expenseData.expenseHeadId || expenseData.expenseHead;
    if (headId) {
      expenseData.expenseHead = headId;
    }
    if (!expenseData.title && expenseData.name) {
      expenseData.title = expenseData.name;
    }
    if (!expenseData.name && expenseData.title) {
      expenseData.name = expenseData.title;
    }

    const numAmount = Number(expenseData.amount);
    if (isNaN(numAmount) || numAmount <= 0) {
      return res.status(400).json({ 
        success: false, 
        message: 'Valid positive expense amount is required' 
      });
    }
    expenseData.amount = numAmount;

    if (!expenseData.invoiceNumber) {
      expenseData.invoiceNumber = `EXP-${Date.now().toString().slice(-5)}`;
    }
    if (req.user) {
      expenseData.recordedBy = req.user._id;
    }
    expenseData.tenant = req.tenantId || req.user?.tenant?._id || req.user?.tenant || null;

    if (req.file) {
      expenseData.receiptUrl = `uploads/documents/${req.file.filename}`;
    }

    const expense = await Expense.create(expenseData);
    const populated = await Expense.findById(expense._id)
      .populate('expenseHead', 'name description')
      .populate('bankAccount', 'accountTitle bankName');

    res.status(201).json({ success: true, data: populated });
  } catch (error) { 
    if (req.file) deleteFileFromDisk(`uploads/documents/${req.file.filename}`);
    next(error); 
  }
};

exports.getExpenses = async (req, res, next) => {
  try {
    const { category, expenseHead, startDate, endDate, search } = req.query;
    const resolvedTenant = req.tenantId || req.user?.tenant?._id || req.user?.tenant || null;
    let query = {};
    if (resolvedTenant) query.tenant = resolvedTenant;

    if (category) query.category = category;
    if (expenseHead) query.expenseHead = expenseHead;
    if (startDate && endDate) {
      query.date = { $gte: new Date(startDate), $lte: new Date(endDate) };
    }
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { title: { $regex: search, $options: 'i' } },
        { invoiceNumber: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } }
      ];
    }

    const expenses = await Expense.find(query)
      .populate('expenseHead', 'name description')
      .populate('bankAccount', 'accountTitle bankName')
      .populate('recordedBy', 'username email')
      .sort({ date: -1, createdAt: -1 });

    res.status(200).json({ success: true, count: expenses.length, data: expenses });
  } catch (error) { next(error); }
};

exports.updateExpense = async (req, res, next) => {
  try {
    const resolvedTenant = req.tenantId || req.user?.tenant?._id || req.user?.tenant;
    const existing = await Expense.findById(req.params.id);
    if (!existing) return res.status(404).json({ success: false, message: 'Expense not found' });

    if (resolvedTenant && existing.tenant && existing.tenant.toString() !== resolvedTenant.toString()) {
      return res.status(403).json({ success: false, message: 'Forbidden' });
    }

    const payload = { ...req.body };
    const headId = payload.expenseHeadId || payload.expenseHead;
    if (headId) payload.expenseHead = headId;
    if (payload.name && !payload.title) payload.title = payload.name;
    if (payload.amount) payload.amount = Number(payload.amount);

    const expense = await Expense.findByIdAndUpdate(req.params.id, payload, { new: true })
      .populate('expenseHead', 'name description')
      .populate('bankAccount', 'accountTitle bankName');

    res.json({ success: true, data: expense });
  } catch (error) { next(error); }
};

exports.deleteExpense = async (req, res, next) => {
  try {
    const resolvedTenant = req.tenantId || req.user?.tenant?._id || req.user?.tenant;
    const expense = await Expense.findById(req.params.id);
    if (!expense) return res.status(404).json({ success: false, message: 'Expense not found' });

    if (resolvedTenant && expense.tenant && expense.tenant.toString() !== resolvedTenant.toString()) {
      return res.status(403).json({ success: false, message: 'Forbidden' });
    }
    
    if (expense.receiptUrl) {
      deleteFileFromDisk(expense.receiptUrl);
    }
    
    await expense.deleteOne();
    res.status(200).json({ success: true, message: 'Expense deleted successfully' });
  } catch(error) { next(error); }
};
