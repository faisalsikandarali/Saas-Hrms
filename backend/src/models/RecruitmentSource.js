const mongoose = require('mongoose');

const recruitmentSourceSchema = new mongoose.Schema({
  // Organization Reference
  organization: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Organization',
    required: true
  },

  // Source Details
  name: {
    type: String,
    required: true,
    trim: true
  },
  code: {
    type: String,
    required: true,
    unique: true,
    uppercase: true,
    trim: true
  },
  type: {
    type: String,
    enum: ['job_board', 'social_media', 'referral', 'university', 'recruitment_agency', 'company_website', 'job_fair', 'walk_in', 'other'],
    required: true
  },
  category: {
    type: String,
    enum: ['online', 'offline', 'referral', 'agency', 'direct'],
    required: true
  },

  // Source Details
  website: {
    type: String,
    default: null
  },
  contactEmail: {
    type: String,
    default: null
  },
  contactPhone: {
    type: String,
    default: null
  },
  accountDetails: {
    type: String,
    default: null
  },

  // Cost Information
  cost: {
    type: Number,
    default: 0
  },
  costType: {
    type: String,
    enum: ['per_post', 'per_hire', 'subscription', 'free'],
    default: 'free'
  },
  currency: {
    type: String,
    default: 'USD'
  },
  billingCycle: {
    type: String,
    enum: ['monthly', 'quarterly', 'yearly', 'one_time'],
    default: 'one_time'
  },

  // Status
  status: {
    type: String,
    enum: ['active', 'inactive', 'archived'],
    default: 'active'
  },

  // Performance Metrics
  metrics: {
    totalApplications: {
      type: Number,
      default: 0
    },
    totalHires: {
      type: Number,
      default: 0
    },
    conversionRate: {
      type: Number,
      default: 0
    },
    averageTimeToHire: {
      type: Number,
      default: 0
    },
    costPerHire: {
      type: Number,
      default: 0
    },
    qualityOfHire: {
      type: Number,
      min: 1,
      max: 5,
      default: null
    }
  },

  // Referral Program (if referral source)
  referralProgram: {
    enabled: {
      type: Boolean,
      default: false
    },
    bonusAmount: {
      type: Number,
      default: 0
    },
    bonusCurrency: {
      type: String,
      default: 'USD'
    },
    eligibilityCriteria: {
      type: String,
      default: null
    }
  },

  // Agency Details (if recruitment agency)
  agencyDetails: {
    agencyName: String,
    contactPerson: String,
    contractStartDate: Date,
    contractEndDate: Date,
    terms: String
  },

  // University Details (if university source)
  universityDetails: {
    universityName: String,
    contactPerson: String,
    campusLocation: String,
    partnershipType: String,
    mouValidUntil: Date
  },

  // Description
  description: {
    type: String,
    default: null
  },

  // Notes
  notes: {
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
recruitmentSourceSchema.index({ organization: 1, status: 1 });
recruitmentSourceSchema.index({ type: 1, status: 1 });
recruitmentSourceSchema.index({ code: 1 }, { unique: true });

// Update the updatedAt timestamp before saving
recruitmentSourceSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  
  // Calculate conversion rate
  if (this.metrics.totalApplications > 0) {
    this.metrics.conversionRate = (this.metrics.totalHires / this.metrics.totalApplications) * 100;
  }
  
  // Calculate cost per hire
  if (this.metrics.totalHires > 0 && this.cost > 0) {
    this.metrics.costPerHire = this.cost / this.metrics.totalHires;
  }
  
  next();
});

// Virtual for isEffective
recruitmentSourceSchema.virtual('isEffective').get(function() {
  return this.metrics.conversionRate >= 10 && this.metrics.qualityOfHire >= 3;
});

// Ensure virtuals are included in JSON
recruitmentSourceSchema.set('toJSON', { virtuals: true });
recruitmentSourceSchema.set('toObject', { virtuals: true });

module.exports = mongoose.model('RecruitmentSource', recruitmentSourceSchema);