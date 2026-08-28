const mongoose = require('mongoose');

const jobRequisitionSchema = new mongoose.Schema({
  // Organization Reference
  organization: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Organization',
    required: true
  },

  // Department Reference
  department: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Department',
    required: true
  },

  // Branch Reference
  branch: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Branch',
    required: true
  },

  // Team Reference (optional)
  team: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Team',
    default: null
  },

  // Designation Reference
  designation: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Designation',
    required: true
  },

  // Hiring Manager (Department Manager)
  hiringManager: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Employee',
    required: true
  },

  // Requisition Details
  jobTitle: {
    type: String,
    required: true,
    trim: true
  },
  requisitionCode: {
    type: String,
    required: true,
    unique: true,
    uppercase: true,
    trim: true
  },
  description: {
    type: String,
    required: true
  },

  // Position Details
  numberOfPositions: {
    type: Number,
    required: true,
    min: 1
  },
  employmentType: {
    type: String,
    enum: ['full_time', 'part_time', 'contract', 'intern', 'temporary'],
    required: true
  },
  workLocation: {
    type: String,
    enum: ['on_site', 'remote', 'hybrid'],
    required: true
  },
  location: {
    type: String,
    required: true
  },

  // Requirements
  requiredSkills: [{
    skill: String,
    level: {
      type: String,
      enum: ['beginner', 'intermediate', 'advanced', 'expert'],
      default: 'intermediate'
    },
    isMandatory: {
      type: Boolean,
      default: true
    }
  }],
  preferredSkills: [{
    skill: String,
    level: {
      type: String,
      enum: ['beginner', 'intermediate', 'advanced', 'expert'],
      default: 'intermediate'
    }
  }],
  qualifications: [{
    degree: String,
    field: String,
    isMandatory: {
      type: Boolean,
      default: false
    }
  }],
  experience: {
    minimumYears: {
      type: Number,
      default: 0
    },
    maximumYears: {
      type: Number,
      default: null
    },
    required: {
      type: Boolean,
      default: true
    }
  },

  // Salary Range
  salaryRange: {
    minimum: {
      type: Number,
      required: true
    },
    maximum: {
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

  // Priority
  priority: {
    type: String,
    enum: ['low', 'medium', 'high', 'critical'],
    required: true,
    default: 'medium'
  },

  // Hiring Reason
  hiringReason: {
    type: String,
    enum: ['new_position', 'replacement', 'expansion', 'seasonal', 'project_based', 'other'],
    required: true
  },
  hiringReasonDetails: {
    type: String,
    default: null
  },

  // Replaced Employee (if replacement)
  replacedEmployee: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Employee',
    default: null
  },
  replacementReason: {
    type: String,
    default: null
  },

  // Timeline
  requestedStartDate: {
    type: Date,
    required: true
  },
  expectedHireDate: {
    type: Date,
    default: null
  },

  // Budget
  budgetCode: {
    type: String,
    default: null
  },
  budgetApproved: {
    type: Boolean,
    default: false
  },

  // Approval Workflow
  status: {
    type: String,
    enum: ['draft', 'submitted', 'pending_approval', 'approved', 'rejected', 'cancelled', 'completed'],
    default: 'draft'
  },
  submittedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Employee',
    default: null
  },
  submittedAt: {
    type: Date,
    default: null
  },
  approvedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Employee',
    default: null
  },
  approvedAt: {
    type: Date,
    default: null
  },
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
    default: null
  },

  // Linked Job Opening
  jobOpening: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'JobOpening',
    default: null
  },

  // Additional Notes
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
jobRequisitionSchema.index({ organization: 1, status: 1 });
jobRequisitionSchema.index({ department: 1, status: 1 });
jobRequisitionSchema.index({ hiringManager: 1, status: 1 });
jobRequisitionSchema.index({ priority: 1, status: 1 });
jobRequisitionSchema.index({ requisitionCode: 1 }, { unique: true });

// Update the updatedAt timestamp before saving
jobRequisitionSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

// Virtual for daysSinceSubmission
jobRequisitionSchema.virtual('daysSinceSubmission').get(function() {
  if (!this.submittedAt) return null;
  const today = new Date();
  const submitted = new Date(this.submittedAt);
  const diffTime = today - submitted;
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
});

// Virtual for isUrgent
jobRequisitionSchema.virtual('isUrgent').get(function() {
  return this.priority === 'high' || this.priority === 'critical';
});

// Ensure virtuals are included in JSON
jobRequisitionSchema.set('toJSON', { virtuals: true });
jobRequisitionSchema.set('toObject', { virtuals: true });

module.exports = mongoose.model('JobRequisition', jobRequisitionSchema);