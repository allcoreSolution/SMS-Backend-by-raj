const mongoose = require('mongoose');

const roleSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true,
  },
  scope: {
    type: String,
    enum: ['superadmin', 'school', 'global', 'branch'],
    default: 'school',
    index: true,
  },
  tenant: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Tenant',
    default: null,
    index: true,
  },
  permissions: {
    type: [String],
    default: [],
  },
  description: {
    type: String,
    trim: true,
    default: '',
  },
  isSystem: {
    type: Boolean,
    default: false,
  }
}, {
  timestamps: true,
});

// Non-unique compound index for fast querying by scope, tenant, and name
roleSchema.index({ scope: 1, tenant: 1, name: 1 });

module.exports = mongoose.model('Role', roleSchema);
