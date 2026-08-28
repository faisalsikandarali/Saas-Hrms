const mongoose = require('mongoose');

const pipSchema = new mongoose.Schema({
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

  // Performance Review Reference
  performanceReview: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'PerformanceReview',
    required: true
  },

  // Manager Reference
  manager: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Employee',
    required: true
  },

  // PIP Period
  pipPeriod: {
    startDate: {
      type: Date,
      required: true
    },
    endDate: {
      type: Date,
      required: true
    },
    durationWeeks: {
      type: Number,
      required: true,
      min: 4,
      max: 12
    }
  },

  // Issue Identification
  issueIdentification: {
    performanceIssues: [{
      issue: {
        type: String,
        required: true
      },
      severity: {
        type: String,
        enum: ['low', 'medium', 'high', 'critical'],
        default: 'medium'
      },
      evidence: {
        type: String,
        default: null
      }
    }],
    rootCause: {
      type: String,
      required: true
    },
    expectedStandards: {
      type: String,
      required: true
    }
  },

  // Improvement Goals
  improvementGoals: [{
    id: {
      type: String,
      default: () => new mongoose.Types.ObjectId().toString()
    },
    goal: {
      type: String,
      required: true
    },
    description: {
      type: String,
      required: true
    },
    successCriteria: {
      type: String,
      required: true
    },
    priority: {
      type: String,
      enum: ['low', 'medium', 'high'],
      default: 'medium'
    },
    targetDate: {
      type: Date,
      required: true
    },
    status: {
      type: String,
      enum: ['not_started', 'in_progress', 'completed', 'overdue'],
      default: 'not_started'
    },
    progress: {
      type: Number,
      default: 0,
      min: 0,
      max: 100
    }
  }],

  // Action Plan
  actionPlan: {
    trainingRequired: {
      type: Boolean,
      default: false
    },
    trainingDetails: [{
      course: String,
      provider: String,
      duration: String,
      deadline: Date,
      status: {
        type: String,
        enum: ['pending', 'in_progress', 'completed'],
        default: 'pending'
      }
    }],
    mentoringRequired: {
      type: Boolean,
      default: false
    },
    mentor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Employee',
      default: null
    },
    mentoringSchedule: {
      type: String,
      default: null
    },
    resourcesNeeded: [{
      resource: String,
      availability: String
    }],
    supportSystem: {
      type: String,
      default: null
    }
  },

  // Progress Tracking
  progressTracking: {
    weeklyCheckins: [{
      week: {
        type: Number,
        required: true
      },
    checkinDate: {
      type: Date,
      required: true
    },
    notes: {
      type: String,
      required: true
    },
    managerRating: {
      type: Number,
      min: 1,
      max: 5,
      default: null
    },
    employeeComments: {
      type: String,
      default: null
    }
    }],
    milestones: [{
      milestone: {
        type: String,
        required: true
      },
    targetDate: {
      type: Date,
      required: true
    },
    achieved: {
      type: Boolean,
      default: false
    },
    achievedDate: {
      type: Date,
      default: null
    },
    notes: {
      type: String,
      default: null
    }
    }]
  },

  // Manager Notes
  managerNotes: {
    type: String,
    required: true
  },

  // Employee Response
  employeeResponse: {
    type: String,
    default: null
  },
  employeeAcknowledged: {
    type: Boolean,
    default: false
  },
  employeeAcknowledgedAt: {
    type: Date,
    default: null
  },

  // Outcome
  outcome: {
    finalStatus: {
      type: String,
      enum: ['ongoing', 'successful', 'unsuccessful', 'extended', 'terminated'],
      default: 'ongoing'
    },
    finalRating: {
      type: Number,
      min: 1,
      max: 5,
      default: null
    },
    terminationDate: {
      type: Date,
      default: null
    },
    terminationReason: {
      type: String,
      default: null
    },
    nextSteps: {
      type: String,
      default: null
    }
  },

  // Status
  status: {
    type: String,
    enum: ['draft', 'active', 'completed', 'cancelled'],
    default: 'draft'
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

  // Timeline
  startedAt: {
    type: Date,
    default: null
  },
  completedAt: {
    type: Date,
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
pipSchema.index({ employee: 1, status: 1 });
pipSchema.index({ organization: 1, status: 1 });
pipSchema.index({ manager: 1, status: 1 });
pipSchema.index({ performanceReview: 1 });
pipSchema.index({ 'pipPeriod.endDate': 1, status: 1 });

// Update the updatedAt timestamp before saving
pipSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

// Virtual for overall progress
pipSchema.virtual('overallProgress').get(function() {
  if (this.improvementGoals.length === 0) return 0;
  const totalProgress = this.improvementGoals.reduce((sum, goal) => sum + goal.progress, 0);
  return totalProgress / this.improvementGoals.length;
});

// Virtual for days remaining
pipSchema.virtual('daysRemaining').get(function() {
  const today = new Date();
  const end = new Date(this.pipPeriod.endDate);
  const diffTime = end - today;
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
});

// Ensure virtuals are included in JSON
pipSchema.set('toJSON', { virtuals: true });
pipSchema.set('toObject', { virtuals: true });

module.exports = mongoose.model('PIP', pipSchema);