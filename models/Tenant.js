const mongoose = require('mongoose');

const tenantSchema = new mongoose.Schema({
  schoolName: { type: String, required: true },
  email: { type: String, required: true },
  phone: { type: String },
  schoolCode: { type: String, sparse: true, uppercase: true, trim: true, index: true },
  shortCode: { type: String, sparse: true, lowercase: true, trim: true, index: true },
  subdomain: { type: String, sparse: true },
  plan: { type: String, default: 'Trial' },
  status: { type: String, enum: ['Active', 'Inactive', 'Suspended', 'Pending'], default: 'Active' },
  validUntil: { type: Date },
  
  // Wallet / Quota for API usage
  smsQuota: { type: Number, default: 0 },
  whatsappQuota: { type: Number, default: 0 },
  emailQuota: { type: Number, default: 1000 },
  storageLimitMB: { type: Number, default: 1024 }, // 1 GB free
  
  // Customization
  logoUrl: { type: String },
  address: { type: String },
  city: { type: String },
  state: { type: String },
  adminName: { type: String },
  studentsCount: { type: Number, default: 0 } // Cache count
}, { timestamps: true });

tenantSchema.pre('save', function(next) {
  if (!this.schoolCode) {
    const slug = (this.schoolName || 'SCH').trim().replace(/[^a-zA-Z0-9]/g, '').slice(0, 4).toUpperCase() || 'SCH';
    const num = this._id ? this._id.toString().slice(-4).toUpperCase() : Math.floor(100 + Math.random() * 900);
    this.schoolCode = `${slug}-${num}`;
  }
  if (!this.shortCode) {
    this.shortCode = this.schoolCode.toLowerCase();
  }
  if (!this.subdomain) {
    this.subdomain = (this.schoolName || 'school').trim().toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 15) || this.shortCode;
  }
  next();
});

module.exports = mongoose.model('Tenant', tenantSchema);