const mongoose = require('mongoose');

const platformAuditLogSchema = new mongoose.Schema({
  action: { 
    type: String, 
    required: true,
    trim: true 
  },
  targetType: { 
    type: String, 
    default: 'Tenant' 
  },
  targetId: { 
    type: String 
  },
  targetName: { 
    type: String 
  },
  actor: { 
    type: String, 
    default: 'Super Admin (RAJ YADAV)' 
  },
  ip: { 
    type: String, 
    default: '127.0.0.1' 
  },
  details: { 
    type: mongoose.Schema.Types.Mixed 
  },
  status: { 
    type: String, 
    enum: ['SUCCESS', 'WARNING', 'FAILED'], 
    default: 'SUCCESS' 
  }
}, { timestamps: true });

module.exports = mongoose.model('PlatformAuditLog', platformAuditLogSchema);
