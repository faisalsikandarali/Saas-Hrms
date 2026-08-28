const mongoose = require('mongoose');

const jobOfferSchema = new mongoose.Schema({
  // Organization Reference
  organization: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Organization',
    required: true
  },

  // Application Reference
  application: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Application',
    required: true
  },

  // Candidate Reference
  candidate: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Candidate',
    required: true
  },

  // Job Opening Reference
  jobOpening: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'JobOpening',
    required: true
  },

  // Offer Details
  offerCode: {
    type: String,
    required: true,
    unique: true,
    uppercase: true,
    trim: true
  },
  offerTitle: {
    type: String,
    required: true
  },

  // Position Details
  position: {
    title: String,
    designation: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Designation'
    },
    department: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Department'
    },
    branch: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Branch'
    },
    team: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Team'
    },
    workLocation: {
      type: String,
      enum: ['on_site', 'remote', 'hybrid']
    },
    location: String
  },

  // Employment Details
  employmentType: {
    type: String,
    enum: ['full_time', 'part_time', 'contract', 'intern', 'temporary'],
    required: true
  },
  startDate: {
    type: Date,
    required: true
  },
  reportingTo: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Employee',
    default: null
  },

  // Compensation
  compensation: {
    baseSalary: {
      amount: {
        type: Number,
        required: true
      },
      currency: {
        type: String,
        default: 'USD'
      },
      period: {
        type: String,
        enum: ['hourly', 'monthly', 'yearly'],
        default: 'yearly'
      }
    },
    variablePay: {
      type: Number,
      default: 0
    },
    bonuses: [{
      type: String,
      amount: Number,
      eligibility: String
    }],
    totalCompensation: {
      type: Number,
      default: null
    }
  },

  // Benefits
  benefits: [{
    type: String,
    description: String,
    value: String
  }],
  benefitsSummary: {
    type: String,
    default: null
  },

  // Terms and Conditions
  probationPeriod: {
    enabled: {
      type: Boolean,
      default: true
    },
    duration: {
      type: Number,
      default: 90
    },
    durationUnit: {
      type: String,
      enum: ['days', 'months'],
      default: 'days'
    }
  },
  noticePeriod: {
    type: Number,
    default: 30
  },
  noticePeriodUnit: {
    type: String,
    enum: ['days', 'months'],
    default: 'days'
  },
  workingHours: {
    type: String,
    default: '9 AM - 5 PM'
  },
  workingDays: {
    type: String,
    default: 'Monday - Friday'
  },

  // Offer Status
  status: {
    type: String,
    enum: ['draft', 'sent', 'accepted', 'rejected', 'expired', 'withdrawn'],
    required: true,
    default: 'draft'
  },

  // Timeline
  createdAt: {
    type: Date,
    default: Date.now
  },
  sentAt: {
    type: Date,
    default: null
  },
  sentBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    default: null
  },
  responseDeadline: {
    type: Date,
    default: null
  },
  respondedAt: {
    type: Date,
    default: null
  },
  acceptedAt: {
    type: Date,
    default: null
  },
  rejectedAt: {
    type: Date,
    default: null
  },
  expiredAt: {
    type: Date,
    default: null
  },
  withdrawnAt: {
    type: Date,
    default: null
  },

  // Response Details
  response: {
    type: String,
    enum: ['accepted', 'rejected'],
    default: null
  },
  rejectionReason: {
    type: String,
    default: null
  },
  negotiation: {
    requested: {
      type: Boolean,
      default: false
    },
    requestedItems: [{
      item: String,
      originalValue: String,
      requestedValue: String,
      status: {
        type: String,
        enum: ['pending', 'approved', 'rejected']
      }
    }]
  },

  // Document
  offerDocument: {
    type: String,
    default: null
  },
  documentUrl: {
    type: String,
    default: null
  },
  documentGeneratedAt: {
    type: Date,
    default: null
  },

  // Additional Terms
  additionalTerms: {
    type: String,
    default: null
  },
  specialConditions: {
    type: String,
    default: null
  },

  // Notes
  notes: {
    type: String,
    default: null
  },
  internalNotes: {
    type: String,
    default: null
  },

  // Approved By
  approvedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Employee',
    default: null
  },
  approvedAt: {
    type: Date,
    default: null
  },

  // Hired Employee Reference (if accepted)
  hiredEmployee: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Employee',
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
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

// Indexes for efficient queries
jobOfferSchema.index({ organization: 1, status: 1 });
jobOfferSchema.index({ application: 1 });
jobOfferSchema.index({ candidate: 1, status: 1 });
jobOfferSchema.index({ jobOpening: 1, status: 1 });
jobOfferSchema.index({ offerCode: 1 }, { unique: true });

// Update the updatedAt timestamp before saving
jobOfferSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  
  // Calculate total compensation
  if (this.compensation.baseSalary.amount) {
    this.compensation.totalCompensation = this.compensation.baseSalary.amount + this.compensation.variablePay;
  }
  
  // Auto-expire if deadline passed
  if (this.status === 'sent' && this.responseDeadline && new Date() > this.responseDeadline) {
    this.status = 'expired';
    this.expiredAt = new Date();
  }
  
  next();
});

// Virtual for daysUntilDeadline
jobOfferSchema.virtual('daysUntilDeadline').get(function() {
  if (!this.responseDeadline) return null;
  const today = new Date();
  const deadline = new Date(this.responseDeadline);
  const diffTime = deadline - today;
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
});

// Virtual for isExpiringSoon
jobOfferSchema.virtual('isExpiringSoon').get(function() {
  const days = this.daysUntilDeadline;
  return days !== null && days <= 3 && days > 0;
});

// Virtual for timeToResponse
jobOfferSchema.virtual('timeToResponse').get(function() {
  if (!this.sentAt || !this.respondedAt) return null;
  const diffTime = this.respondedAt - this.sentAt;
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
});

// Ensure virtuals are included in JSON
jobOfferSchema.set('toJSON', { virtuals: true });
jobOfferSchema.set('toObject', { virtuals: true });

module.exports = mongoose.model('JobOffer', jobOfferSchema);