const mongoose = require('mongoose');

const incomeHeadSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Income head name is required'],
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

incomeHeadSchema.index({ tenant: 1, name: 1 });

module.exports = mongoose.model('IncomeHead', incomeHeadSchema);
