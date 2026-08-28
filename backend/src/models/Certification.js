const mongoose = require('mongoose');

const certificationSchema = new mongoose.Schema({
  // Employee Reference
  employee: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Employee',
    required: true
  },

  // Organization Reference
  organization: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Organization',
    required: true
  },

  // Training Reference (if certification is from training)
  training: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Training',
    default: null
  },

  // Enrollment Reference
  enrollment: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Enrollment',
    default: null
  },

  // Certificate Details
  certificateName: {
    type: String,
    required: true
  },
  certificateNumber: {
    type: String,
    required: true,
    unique: true
  },
  issuingOrganization: {
    type: String,
    required: true
  },

  // Issue and Expiry Dates
  issueDate: {
    type: Date,
    required: true
  },
  expiryDate: {
    type: Date,
    default: null
  },
  validityPeriod: {
    type: Number,
    default: null
  },
  validityUnit: {
    type: String,
    enum: ['days', 'months', 'years'],
    default: 'years'
  },

  // Category
  category: {
    type: String,
    enum: ['technical', 'professional', 'safety', 'compliance', 'industry_specific', 'other'],
    required: true
  },

  // Level
  level: {
    type: String,
    enum: ['beginner', 'intermediate', 'advanced', 'expert', 'specialist'],
    default: 'intermediate'
  },

  // Status
  status: {
    type: String,
    enum: ['active', 'expired', 'revoked', 'suspended', 'pending'],
    default: 'active'
  },

  // Document
  document: {
    type: String,
    default: null
  },
  documentType: {
    type: String,
    enum: ['pdf', 'image', 'link', 'other'],
    default: 'pdf'
  },

  // Verification
  verificationUrl: {
    type: String,
    default: null
  },
  verificationCode: {
    type: String,
    default: null
  },
  isVerified: {
    type: Boolean,
    default: false
  },
  verifiedAt: {
    type: Date,
    default: null
  },

  // Expiry Notification
  notificationSent: {
    type: Boolean,
    default: false
  },
  notificationDays: {
    type: Number,
    default: 30
  },
  lastNotificationDate: {
    type: Date,
    default: null
  },

  // Renewal
  renewalRequired: {
    type: Boolean,
    default: false
  },
  renewalDate: {
    type: Date,
    default: null
  },
  renewedFrom: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Certification',
    default: null
  },
  renewedTo: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Certification',
    default: null
  },

  // Cost
  cost: {
    type: Number,
    default: 0
  },
  currency: {
    type: String,
    default: 'USD'
  },
  sponsoredByCompany: {
    type: Boolean,
    default: false
  },

  // Skills/Coverage
  skillsCovered: [{
    type: String
  }],

  // Notes
  notes: {
    type: String,
    default: null
  },

  // Branch/Department/Team References
  branch: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Branch',
    default: null
  },
  department: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Department',
    default: null
  },
  team: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Team',
    default: null
  },

  // Additional Notes
  additionalNotes: {
    type: String,
    default: null
  },

  // Audit
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  updatedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    default: null
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

// Indexes for efficient queries
certificationSchema.index({ employee: 1, status: 1 });
certificationSchema.index({ organization: 1, status: 1 });
certificationSchema.index({ expiryDate: 1, status: 1 });
certificationSchema.index({ certificateNumber: 1 }, { unique: true });
certificationSchema.index({ category: 1, status: 1 });

// Update the updatedAt timestamp before saving
certificationSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  
  // Check if certificate is expired
  if (this.expiryDate && new Date() > this.expiryDate) {
    this.status = 'expired';
  }
  
  // Check if renewal is required (30 days before expiry)
  if (this.expiryDate && !this.renewalRequired) {
    const today = new Date();
    const expiry = new Date(this.expiryDate);
    const diffTime = expiry - today;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays <= 30 && diffDays > 0) {
      this.renewalRequired = true;
    }
  }
  
  next();
});

// Virtual for daysRemaining
certificationSchema.virtual('daysRemaining').get(function() {
  if (!this.expiryDate) return null;
  const today = new Date();
  const expiry = new Date(this.expiryDate);
  const diffTime = expiry - today;
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
});

// Virtual for isExpiringSoon
certificationSchema.virtual('isExpiringSoon').get(function() {
  const days = this.daysRemaining;
  return days !== null && days <= 30 && days > 0;
});

// Virtual for isExpired
certificationSchema.virtual('isExpired').get(function() {
  if (!this.expiryDate) return false;
  return new Date() > this.expiryDate;
});

// Ensure virtuals are included in JSON
certificationSchema.set('toJSON', { virtuals: true });
certificationSchema.set('toObject', { virtuals: true });

module.exports = mongoose.model('Certification', certificationSchema);