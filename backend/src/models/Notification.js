const mongoose = require('mongoose');

const notificationSchema = new mongoose.Schema({
  recipient: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },
  title: {
    type: String,
    required: true,
    trim: true
  },
  message: {
    type: String,
    required: true,
    trim: true
  },
  type: {
    type: String,
    required: true,
    enum: [
      'leave_request',
      'leave_approved',
      'leave_rejected',
      'attendance_late',
      'attendance_missing',
      'attendance_correction',
      'payroll_generated',
      'payslip_available',
      'performance_review',
      'goal_assigned',
      'goal_deadline',
      'training_assigned',
      'training_completed',
      'certificate_expiring',
      'interview_scheduled',
      'interview_rescheduled',
      'job_offer',
      'system'
    ]
  },
  module: {
    type: String,
    required: true,
    enum: ['leave', 'attendance', 'payroll', 'performance', 'training', 'recruitment', 'system']
  },
  referenceId: {
    type: mongoose.Schema.Types.ObjectId,
    required: false
  },
  isRead: {
    type: Boolean,
    default: false,
    index: true
  },
  priority: {
    type: String,
    enum: ['low', 'medium', 'high', 'urgent'],
    default: 'medium'
  },
  actionRequired: {
    type: Boolean,
    default: false
  },
  actionUrl: {
    type: String,
    default: null
  },
  expiresAt: {
    type: Date,
    default: null
  },
  metadata: {
    type: mongoose.Schema.Types.Mixed,
    default: {}
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    default: null
  }
}, {
  timestamps: true
});

// Indexes for better query performance
notificationSchema.index({ recipient: 1, isRead: 1, createdAt: -1 });
notificationSchema.index({ recipient: 1, type: 1, createdAt: -1 });
notificationSchema.index({ createdAt: 1, expiresAt: 1 });

// Static method to mark notifications as read
notificationSchema.statics.markAsRead = async function(userId, notificationIds = null) {
  const query = { recipient: userId, isRead: false };
  if (notificationIds) {
    query._id = { $in: notificationIds };
  }
  return this.updateMany(query, { isRead: true });
};

// Static method to get unread count
notificationSchema.statics.getUnreadCount = async function(userId) {
  return this.countDocuments({ recipient: userId, isRead: false });
};

// Static method to delete expired notifications
notificationSchema.statics.deleteExpired = async function() {
  return this.deleteMany({ expiresAt: { $lt: new Date() } });
};

// Instance method to check if notification is expired
notificationSchema.methods.isExpired = function() {
  if (!this.expiresAt) return false;
  return new Date() > this.expiresAt;
};

module.exports = mongoose.model('Notification', notificationSchema);