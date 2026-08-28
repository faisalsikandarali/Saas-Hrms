const mongoose = require('mongoose');

const jobOpeningSchema = new mongoose.Schema({
  // Organization Reference
  organization: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Organization',
    required: true
  },

  // Job Requisition Reference
  jobRequisition: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'JobRequisition',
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

  // Hiring Manager
  hiringManager: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Employee',
    required: true
  },

  // Job Details
  jobTitle: {
    type: String,
    required: true,
    trim: true
  },
  jobCode: {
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
  responsibilities: [{
    type: String,
    required: true
  }],
  requirements: [{
    type: String,
    required: true
  }],

  // Skills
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

  // Qualifications
  qualifications: [{
    degree: String,
    field: String,
    isMandatory: {
      type: Boolean,
      default: false
    }
  }],

  // Experience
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

  // Employment Details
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
    },
    isVisible: {
      type: Boolean,
      default: true
    }
  },

  // Benefits
  benefits: [{
    type: String
  }],

  // Application Details
  applicationDeadline: {
    type: Date,
    required: true
  },
  applicationInstructions: {
    type: String,
    default: null
  },
  requiredDocuments: [{
    type: String,
    enum: ['resume', 'cover_letter', 'portfolio', 'certificates', 'other']
  }],

  // Posting Status
  status: {
    type: String,
    enum: ['draft', 'published', 'paused', 'closed', 'cancelled'],
    default: 'draft'
  },
  publishedAt: {
    type: Date,
    default: null
  },
  closedAt: {
    type: Date,
    default: null
  },
  closedReason: {
    type: String,
    default: null
  },

  // Posting Channels
  postingChannels: [{
    channel: {
      type: String,
      enum: ['company_website', 'linkedin', 'indeed', 'glassdoor', 'referral', 'university', 'other']
    },
    posted: {
      type: Boolean,
      default: false
    },
    postedAt: {
      type: Date,
      default: null
    },
    url: {
      type: String,
      default: null
    }
  }],

  // Statistics
  statistics: {
    totalViews: {
      type: Number,
      default: 0
    },
    totalApplications: {
      type: Number,
      default: 0
    },
    shortlisted: {
      type: Number,
      default: 0
    },
    interviewed: {
      type: Number,
      default: 0
    },
    selected: {
      type: Number,
      default: 0
    },
    hired: {
      type: Number,
      default: 0
    },
    rejected: {
      type: Number,
      default: 0
    }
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
jobOpeningSchema.index({ organization: 1, status: 1 });
jobOpeningSchema.index({ department: 1, status: 1 });
jobOpeningSchema.index({ hiringManager: 1, status: 1 });
jobOpeningSchema.index({ applicationDeadline: 1, status: 1 });
jobOpeningSchema.index({ jobCode: 1 }, { unique: true });

// Update the updatedAt timestamp before saving
jobOpeningSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  
  // Auto-update status based on deadline
  if (this.status === 'published' && new Date() > this.applicationDeadline) {
    this.status = 'closed';
    this.closedAt = new Date();
    this.closedReason = 'Application deadline passed';
  }
  
  next();
});

// Virtual for daysUntilDeadline
jobOpeningSchema.virtual('daysUntilDeadline').get(function() {
  const today = new Date();
  const deadline = new Date(this.applicationDeadline);
  const diffTime = deadline - today;
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
});

// Virtual for isExpiringSoon
jobOpeningSchema.virtual('isExpiringSoon').get(function() {
  const days = this.daysUntilDeadline;
  return days !== null && days <= 7 && days > 0;
});

// Virtual for isExpired
jobOpeningSchema.virtual('isExpired').get(function() {
  return new Date() > this.applicationDeadline;
});

// Virtual for fillRate
jobOpeningSchema.virtual('fillRate').get(function() {
  if (this.statistics.totalApplications === 0) return 0;
  return (this.statistics.hired / this.statistics.totalApplications) * 100;
});

// Ensure virtuals are included in JSON
jobOpeningSchema.set('toJSON', { virtuals: true });
jobOpeningSchema.set('toObject', { virtuals: true });

module.exports = mongoose.model('JobOpening', jobOpeningSchema);