const mongoose = require('mongoose');

const applicationSchema = new mongoose.Schema({
  // Organization Reference
  organization: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Organization',
    required: true
  },

  // Job Opening Reference
  jobOpening: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'JobOpening',
    required: true
  },

  // Candidate Reference
  candidate: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Candidate',
    required: true
  },

  // Application Details
  applicationDate: {
    type: Date,
    required: true,
    default: Date.now
  },
  applicationSource: {
    type: String,
    enum: ['linkedin', 'indeed', 'glassdoor', 'company_website', 'referral', 'university', 'job_fair', 'social_media', 'recruiter', 'other'],
    required: true
  },
  sourceDetails: {
    type: String,
    default: null
  },
  referredBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Employee',
    default: null
  },

  // Status Tracking
  status: {
    type: String,
    enum: ['applied', 'screening', 'shortlisted', 'interview', 'selected', 'rejected', 'withdrawn', 'hired'],
    required: true,
    default: 'applied'
  },
  statusHistory: [{
    status: {
      type: String,
      required: true
    },
    changedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    changedAt: {
      type: Date,
      default: Date.now
    },
    notes: {
      type: String,
      default: null
    }
  }],

  // Screening Results
  screening: {
    screenedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Employee',
      default: null
    },
    screenedAt: {
      type: Date,
      default: null
    },
    screeningScore: {
      type: Number,
      min: 0,
      max: 100,
      default: null
    },
    screeningNotes: {
      type: String,
      default: null
    },
    passed: {
      type: Boolean,
      default: null
    }
  },

  // Interview Status
  interviews: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Interview'
  }],
  currentInterviewRound: {
    type: Number,
    default: 0
  },
  totalInterviewRounds: {
    type: Number,
    default: 0
  },

  // Overall Rating
  overallRating: {
    type: Number,
    min: 0,
    max: 100,
    default: null
  },
  overallFeedback: {
    type: String,
    default: null
  },

  // Selection
  selectedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Employee',
    default: null
  },
  selectedAt: {
    type: Date,
    default: null
  },
  selectionNotes: {
    type: String,
    default: null
  },

  // Rejection
  rejectedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Employee',
    default: null
  },
  rejectedAt: {
    type: Date,
    default: null
  },
  rejectionReason: {
    type: String,
    enum: ['not_qualified', 'experience_mismatch', 'salary_expectations', 'cultural_fit', 'better_candidate', 'position_filled', 'withdrew', 'other'],
    default: null
  },
  rejectionDetails: {
    type: String,
    default: null
  },

  // Withdrawal
  withdrawnBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Candidate',
    default: null
  },
  withdrawnAt: {
    type: Date,
    default: null
  },
  withdrawalReason: {
    type: String,
    default: null
  },

  // Hiring
  hiredAt: {
    type: Date,
    default: null
  },
  hiredEmployee: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Employee',
    default: null
  },
  joiningDate: {
    type: Date,
    default: null
  },

  // Job Offer Reference
  jobOffer: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'JobOffer',
    default: null
  },

  // Expected Salary (from candidate)
  expectedSalary: {
    minimum: {
      type: Number,
      default: null
    },
    maximum: {
      type: Number,
      default: null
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

  // Match Score (AI/Manual)
  matchScore: {
    type: Number,
    min: 0,
    max: 100,
    default: null
  },
  matchReasons: [{
    reason: String,
    positive: Boolean
  }],

  // Documents
  coverLetter: {
    type: String,
    default: null
  },
  additionalDocuments: [{
    name: String,
    type: String,
    url: String
  }],

  // Notes
  notes: {
    type: String,
    default: null
  },
  internalNotes: {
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
applicationSchema.index({ organization: 1, status: 1 });
applicationSchema.index({ jobOpening: 1, status: 1 });
applicationSchema.index({ candidate: 1, status: 1 });
applicationSchema.index({ status: 1, applicationDate: 1 });
applicationSchema.index({ applicationSource: 1, status: 1 });

// Update the updatedAt timestamp before saving
applicationSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  
  // Update job opening statistics
  if (this.isModified('status')) {
    this.statusHistory.push({
      status: this.status,
      changedBy: this.updatedBy || this.createdBy,
      changedAt: new Date()
    });
  }
  
  next();
});

// Virtual for daysInProcess
applicationSchema.virtual('daysInProcess').get(function() {
  const today = new Date();
  const applied = new Date(this.applicationDate);
  const diffTime = today - applied;
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
});

// Virtual for interviewCount
applicationSchema.virtual('interviewCount').get(function() {
  return this.interviews.length;
});

// Ensure virtuals are included in JSON
applicationSchema.set('toJSON', { virtuals: true });
applicationSchema.set('toObject', { virtuals: true });

module.exports = mongoose.model('Application', applicationSchema);