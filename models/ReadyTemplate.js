const mongoose = require('mongoose');

const readyTemplateSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  category: { 
    type: String, 
    required: true,
    enum: [
      'id_card', 'staff_id_card', 'marksheet', 'fee_receipt', 'bonafide', 
      'transfer_certificate', 'character_certificate', 'birthday_card', 
      'festival_banner', 'interactive', 'course_certificate', 'admit_card', 
      'academic', 'general'
    ],
    default: 'id_card'
  },
  thumbnailUrl: { type: String, default: '' },
  content: { type: String, default: '' },
  contentJson: { type: Object, default: {} },
  dimensions: {
    widthMm: { type: Number, default: 85.6 },
    heightMm: { type: Number, default: 54 },
    orientation: { type: String, enum: ['landscape', 'portrait'], default: 'landscape' }
  },
  tags: [{ type: String }],
  isDesignerMade: { type: Boolean, default: true },
  isSystemDefault: { type: Boolean, default: false },
  createdBy: { type: String, default: 'Super Admin (RAJ YADAV)' }
}, { timestamps: true });

module.exports = mongoose.model('ReadyTemplate', readyTemplateSchema);
