const mongoose = require('mongoose');

const expenseHeadSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Expense head name is required'],
    trim: true,
  },
  description: {
    type: String,
    trim: true,
  },
  status: {
    type: String,
    enum: ['Active', 'Inactive'],
    default: 'Active',
  },
  tenant: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Tenant',
    index: true,
  }
}, {
  timestamps: true,
});

expenseHeadSchema.index({ tenant: 1, name: 1 });

module.exports = mongoose.model('ExpenseHead', expenseHeadSchema);
