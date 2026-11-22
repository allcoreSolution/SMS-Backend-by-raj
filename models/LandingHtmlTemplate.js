const mongoose = require('mongoose');

const landingHtmlTemplateSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  tag: { type: String, default: 'orange' },
  description: { type: String, default: '' },
  htmlContent: { type: String, required: true },
  active: { type: Boolean, default: false },
  isBundled: { type: Boolean, default: false },
  createdBy: { type: String, default: 'Super Admin (RAJ YADAV)' }
}, { timestamps: true });

module.exports = mongoose.model('LandingHtmlTemplate', landingHtmlTemplateSchema);
