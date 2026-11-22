const mongoose = require('mongoose');

const broadcastAnnouncementSchema = new mongoose.Schema({
  title: { 
    type: String, 
    required: [true, 'Announcement title is required'], 
    trim: true 
  },
  message: { 
    type: String, 
    required: [true, 'Announcement message is required'], 
    trim: true 
  },
  type: { 
    type: String, 
    enum: ['info', 'warning', 'danger', 'success'], 
    default: 'info' 
  },
  targetAudience: { 
    type: String, 
    enum: ['all', 'schools', 'staff', 'students'], 
    default: 'all' 
  },
  priority: { 
    type: String, 
    enum: ['Normal', 'High', 'Urgent'], 
    default: 'Normal' 
  },
  isActive: { 
    type: Boolean, 
    default: true 
  },
  actionUrl: { 
    type: String, 
    default: '' 
  },
  dismissible: { 
    type: Boolean, 
    default: true 
  },
  expiresAt: { 
    type: Date 
  },
  createdBy: { 
    type: String, 
    default: 'Super Admin (RAJ YADAV)' 
  }
}, { timestamps: true });

module.exports = mongoose.model('BroadcastAnnouncement', broadcastAnnouncementSchema);
