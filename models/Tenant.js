const mongoose = require('mongoose');

const tenantSchema = new mongoose.Schema({
  schoolName: { type: String, required: true },
  email: { type: String, required: true },
  phone: { type: String },
  schoolCode: { type: String, sparse: true, uppercase: true, trim: true, index: true },
  shortCode: { type: String, sparse: true, lowercase: true, trim: true, index: true },
  subdomain: { type: String, sparse: true },
  slug: { type: String, sparse: true, lowercase: true, trim: true },
  plan: { type: String, default: 'Trial' },
  status: { type: String, enum: ['Active', 'Inactive', 'Suspended', 'Terminated', 'Pending'], default: 'Active' },
  isTerminated: { type: Boolean, default: false },
  suspensionReason: { type: String, default: '' },
  gracePeriodUntil: { type: Date },
  gstin: { type: String, default: '' },
  validUntil: { type: Date },
  subscriptionEnd: { type: Date },
  
  // 1-Month Free Trial & Subscription Management
  isTrial: { type: Boolean, default: true },
  trialStartDate: { type: Date, default: Date.now },
  trialEndDate: { 
    type: Date, 
    default: function() { 
      return new Date(Date.now() + 30 * 24 * 60 * 60 * 1000); // 30 days free trial
    } 
  },
  subscriptionStatus: { 
    type: String, 
    enum: ['Trial', 'Active', 'Expired', 'Terminated', 'Suspended'], 
    default: 'Trial' 
  },
  
  // Wallet / Quota for API usage
  smsQuota: { type: Number, default: 0 },
  whatsappQuota: { type: Number, default: 0 },
  emailQuota: { type: Number, default: 1000 },
  storageLimitMB: { type: Number, default: 5120 }, // 5 GB
  studentLimit: { type: Number, default: 2500 },
  
  // Onboarding
  onboardingTemplate: { type: String, default: 'cbse-standard' },

  // Billing & Tax Profile
  billingProfile: {
    legalName: { type: String, default: '' },
    country: { type: String, default: 'India' },
    stateCode: { type: String, default: '07' },
    taxId: { type: String, default: '' },
    billingMode: { type: String, default: 'paid_in_full' },
    paidAmount: { type: Number, default: 0 },
    discount: { type: Number, default: 0 },
    discountReason: { type: String, default: '' },
    complimentaryReason: { type: String, default: '' },
    paymentMethod: { type: String, default: 'UPI' },
    paymentReference: { type: String, default: '' },
    paidOn: { type: Date, default: Date.now },
    balanceDue: { type: Number, default: 0 },
    balanceDueDays: { type: Number, default: 30 }
  },

  // Module Overrides (Feature Control)
  moduleOverrides: {
    homework: { type: Boolean, default: true },
    library: { type: Boolean, default: true },
    transport: { type: Boolean, default: true },
    hostel: { type: Boolean, default: true },
    inventory: { type: Boolean, default: true },
    assetManagement: { type: Boolean, default: true },
    aiAssistant: { type: Boolean, default: true },
    liveClasses: { type: Boolean, default: true },
    frontOffice: { type: Boolean, default: true },
    leadManagement: { type: Boolean, default: true },
    onlineExams: { type: Boolean, default: true },
    biometricAttendance: { type: Boolean, default: true },
    cbcAcademics: { type: Boolean, default: true },
    holisticReportCard: { type: Boolean, default: true }
  },

  // Custom Domain (White-Labeling)
  customDomain: {
    domain: { type: String, default: '' },
    status: { type: String, enum: ['pending', 'verified', 'active'], default: 'pending' },
    cnameTarget: { type: String, default: 'sms-frontend-by-raj-school-erp.onrender.com' }
  },

  // Login Branding
  loginBranding: {
    primaryColor: { type: String, default: '#008f8c' },
    heroTitle: { type: String, default: '' },
    heroSubtitle: { type: String, default: '' },
    logoUrl: { type: String, default: '' },
    backgroundUrl: { type: String, default: '' }
  },

  // Mobile App Branding
  appBranding: {
    studentAppName: { type: String, default: '' },
    staffAppName: { type: String, default: '' },
    driverAppName: { type: String, default: '' },
    brandColor: { type: String, default: '#008f8c' }
  },

  // Backup Snapshots
  backups: [
    {
      backupId: { type: String },
      filename: { type: String },
      sizeBytes: { type: Number },
      rowsCount: { type: Number },
      checksum: { type: String },
      createdAt: { type: Date, default: Date.now }
    }
  ],

  // Billing Invoices Record
  billingInvoices: [
    {
      invoiceNumber: { type: String },
      amount: { type: Number },
      paidAmount: { type: Number },
      balanceDue: { type: Number },
      status: { type: String, default: 'Paid' },
      date: { type: Date, default: Date.now },
      paymentMethod: { type: String, default: 'Bank Transfer' },
      reference: { type: String, default: '' }
    }
  ],
  
  // Customization
  logoUrl: { type: String },
  address: { type: String },
  city: { type: String },
  state: { type: String },
  adminName: { type: String },
  studentsCount: { type: Number, default: 0 },
  dbRows: { type: Number, default: 0 }
}, { timestamps: true });

tenantSchema.pre('save', function() {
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
  if (!this.slug) {
    this.slug = this.subdomain;
  }
});

module.exports = mongoose.model('Tenant', tenantSchema);
