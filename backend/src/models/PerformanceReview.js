const mongoose = require('mongoose');

const performanceReviewSchema = new mongoose.Schema({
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

  // Reviewer (Manager)
  reviewer: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Employee',
    required: true
  },

  // Review Period
  reviewPeriod: {
    startDate: {
      type: Date,
      required: true
    },
    endDate: {
      type: Date,
      required: true
    },
    type: {
      type: String,
      enum: ['monthly', 'quarterly', 'yearly', 'probation', 'custom'],
      required: true
    }
  },

  // Overall Rating
  overallRating: {
    type: Number,
    min: 1,
    max: 5,
    default: null
  },

  // Review Criteria
  criteria: [{
    category: {
      type: String,
      required: true
    },
    rating: {
      type: Number,
      min: 1,
      max: 5,
      required: true
    },
    weight: {
      type: Number,
      default: 1,
      min: 0,
      max: 100
    },
    comments: {
      type: String,
      default: null
    }
  }],

  // Goals Achievement
  goalsAchievement: {
    totalGoals: {
      type: Number,
      default: 0
    },
    completedGoals: {
      type: Number,
      default: 0
    },
    overallCompletion: {
      type: Number,
      default: 0,
      min: 0,
      max: 100
    }
  },

  // KPI Scores
  kpiScores: [{
    kpiId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'KPI'
    },
    target: Number,
    actual: Number,
    score: Number,
    weight: Number
  }],
  overallKPIScore: {
    type: Number,
    default: 0,
    min: 0,
    max: 100
  },

  // Strengths
  strengths: [{
    type: String
  }],

  // Areas for Improvement
  areasForImprovement: [{
    type: String
  }],

  // Manager Comments
  managerComments: {
    type: String,
    required: true
  },

  // Employee Feedback
  employeeFeedback: {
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

  // Recommendations
  recommendations: [{
    type: String
  }],

  // Action Items
  actionItems: [{
    description: {
      type: String,
      required: true
    },
    priority: {
      type: String,
      enum: ['low', 'medium', 'high'],
      default: 'medium'
    },
    deadline: {
      type: Date,
      default: null
    },
    status: {
      type: String,
      enum: ['pending', 'in_progress', 'completed'],
      default: 'pending'
    }
  }],

  // Status
  status: {
    type: String,
    enum: ['draft', 'submitted', 'acknowledged', 'completed'],
    default: 'draft'
  },

  // Link to Goals
  goals: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Goal'
  }],

  // Link to KPIs
  kpis: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'KPI'
  }],

  // Link to PIP (if performance is poor)
  pip: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'PIP',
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

  // Review Timeline
  submittedAt: {
    type: Date,
    default: null
  },
  acknowledgedAt: {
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
performanceReviewSchema.index({ employee: 1, 'reviewPeriod.startDate': 1 });
performanceReviewSchema.index({ organization: 1, 'reviewPeriod.startDate': 1 });
performanceReviewSchema.index({ reviewer: 1, status: 1 });
performanceReviewSchema.index({ status: 1, 'reviewPeriod.startDate': 1 });

// Update the updatedAt timestamp before saving
performanceReviewSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

// Virtual for performance level
performanceReviewSchema.virtual('performanceLevel').get(function() {
  if (!this.overallRating) return null;
  if (this.overallRating >= 4.5) return 'Outstanding';
  if (this.overallRating >= 3.5) return 'Exceeds Expectations';
  if (this.overallRating >= 2.5) return 'Meets Expectations';
  if (this.overallRating >= 1.5) return 'Below Expectations';
  return 'Needs Improvement';
});

// Static method to get rating scale
performanceReviewSchema.statics.getRatingScale = function() {
  return {
    1: { label: 'Needs Improvement', description: 'Performance below expectations' },
    2: { label: 'Below Expectations', description: 'Performance needs improvement' },
    3: { label: 'Meets Expectations', description: 'Performance meets expectations' },
    4: { label: 'Exceeds Expectations', description: 'Performance exceeds expectations' },
    5: { label: 'Outstanding', description: 'Exceptional performance' }
  };
};

// Ensure virtuals are included in JSON
performanceReviewSchema.set('toJSON', { virtuals: true });
performanceReviewSchema.set('toObject', { virtuals: true });

module.exports = mongoose.model('PerformanceReview', performanceReviewSchema);