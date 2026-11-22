const mongoose = require('mongoose');

const landingPageSectionSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  type: { type: String, required: true }, // e.g., 'Hero (Image Carousel)', 'Modules Showcase (50+ Grid)', 'Tech Showcase', 'Apps Showcase', 'Pricing Table', 'Contact Form (Tech Dark)', 'Testimonials', 'FAQ', 'Stats Counter'
  hash: { type: String, default: '' }, // e.g., '/#hero-slider'
  active: { type: Boolean, default: true },
  order: { type: Number, default: 0 },
  badge: { type: String, default: '' },
  heading: { type: String, default: '' },
  subheading: { type: String, default: '' },
  ctaText: { type: String, default: '' },
  ctaLink: { type: String, default: '' },
  secondaryCtaText: { type: String, default: '' },
  secondaryCtaLink: { type: String, default: '' },
  contentJson: { type: Object, default: {} }
}, { timestamps: true });

module.exports = mongoose.model('LandingPageSection', landingPageSectionSchema);
