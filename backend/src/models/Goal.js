const mongoose = require('mongoose');

const goalSchema = new mongoose.Schema({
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

  // Goal Details
  title: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    required: true
  },

  // Goal Category
  category: {
    type: String,
    enum: ['technical', 'professional', 'behavioral', 'project', 'training', 'other'],
    default: 'other'
  },

  // Priority
  priority: {
    type: String,
    enum: ['low', 'medium', 'high', 'critical'],
    default: 'medium'
  },

  // Timeline
  startDate: {
    type: Date,
    required: true
  },
  endDate: {
    type: Date,
    required: true
  },

  // Progress Tracking
  targetProgress: {
    type: Number,
    required: true,
    min: 0,
    max: 100,
    default: 100
  },
  currentProgress: {
    type: Number,
    required: true,
    min: 0,
    max: 100,
    default: 0
  },

  // Status
  status: {
    type: String,
    enum: ['not_started', 'in_progress', 'on_hold', 'completed', 'cancelled', 'overdue'],
    default: 'not_started'
  },

  // Manager/Reviewer
  assignedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Employee',
    required: true
  },
  reviewer: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Employee',
    default: null
  },

  // Comments/Updates
  comments: [{
    id: {
      type: String,
      default: () => new mongoose.Types.ObjectId().toString()
    },
    author: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Employee',
      required: true
    },
    comment: {
      type: String,
      required: true
    },
    createdAt: {
      type: Date,
      default: Date.now
    }
  }],

  // Progress Updates
  progressUpdates: [{
    id: {
      type: String,
      default: () => new mongoose.Types.ObjectId().toString()
    },
    progress: {
      type: Number,
      required: true,
      min: 0,
      max: 100
    },
    notes: {
      type: String,
      default: null
    },
    updatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Employee',
      required: true
    },
    updatedAt: {
      type: Date,
      default: Date.now
    }
  }],

  // Success Criteria
  successCriteria: [{
    criteria: {
      type: String,
      required: true
    },
    weight: {
      type: Number,
      default: 1,
      min: 0,
      max: 100
    },
    achieved: {
      type: Boolean,
      default: false
    }
  }],

  // Dependencies
  dependencies: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Goal',
    default: null
  }],

  // Link to Performance Review
  performanceReview: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'PerformanceReview',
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

  // Completion Details
  completedAt: {
    type: Date,
    default: null
  },
  completionNotes: {
    type: String,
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
goalSchema.index({ employee: 1, status: 1 });
goalSchema.index({ organization: 1, status: 1 });
goalSchema.index({ assignedBy: 1, status: 1 });
goalSchema.index({ endDate: 1, status: 1 });

// Update the updatedAt timestamp before saving
goalSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  
  // Auto-update status based on progress and dates
  if (this.currentProgress === 100 && this.status !== 'completed') {
    this.status = 'completed';
    this.completedAt = new Date();
  } else if (this.currentProgress > 0 && this.status === 'not_started') {
    this.status = 'in_progress';
  } else if (new Date() > this.endDate && this.status !== 'completed' && this.status !== 'cancelled') {
    this.status = 'overdue';
  }
  
  next();
});

// Virtual for days remaining
goalSchema.virtual('daysRemaining').get(function() {
  const today = new Date();
  const end = new Date(this.endDate);
  const diffTime = end - today;
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
});

// Virtual for isOverdue
goalSchema.virtual('isOverdue').get(function() {
  return new Date() > this.endDate && this.status !== 'completed';
});

// Ensure virtuals are included in JSON
goalSchema.set('toJSON', { virtuals: true });
goalSchema.set('toObject', { virtuals: true });

module.exports = mongoose.model('Goal', goalSchema);