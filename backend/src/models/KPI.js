const mongoose = require('mongoose');

const kpiSchema = new mongoose.Schema({
  // Employee or Department Reference
  targetFor: {
    type: String,
    enum: ['employee', 'department', 'team'],
    required: true
  },
  employee: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Employee',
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

  // Organization Reference
  organization: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Organization',
    required: true
  },

  // KPI Details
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
  description: {
    type: String,
    required: true
  },

  // KPI Category
  category: {
    type: String,
    enum: ['productivity', 'quality', 'efficiency', 'attendance', 'sales', 'customer_satisfaction', 'teamwork', 'leadership', 'other'],
    default: 'other'
  },

  // Measurement
  measurementType: {
    type: String,
    enum: ['numeric', 'percentage', 'boolean', 'rating', 'count'],
    required: true
  },
  unit: {
    type: String,
    default: null
  },

  // Target and Actual
  target: {
    type: Number,
    required: true
  },
  actual: {
    type: Number,
    default: 0
  },

  // Weight and Score
  weight: {
    type: Number,
    required: true,
    min: 0,
    max: 100,
    default: 100
  },
  score: {
    type: Number,
    default: 0,
    min: 0,
    max: 100
  },

  // Period
  period: {
    type: String,
    enum: ['monthly', 'quarterly', 'yearly', 'custom'],
    required: true
  },
  startDate: {
    type: Date,
    required: true
  },
  endDate: {
    type: Date,
    required: true
  },

  // Status
  status: {
    type: String,
    enum: ['active', 'inactive', 'archived'],
    default: 'active'
  },

  // Performance Thresholds
  thresholds: {
    excellent: {
      type: Number,
      default: 90
    },
    good: {
      type: Number,
      default: 75
    },
    satisfactory: {
      type: Number,
      default: 60
    },
    poor: {
      type: Number,
      default: 0
    }
  },

  // Calculation Formula (for complex KPIs)
  formula: {
    type: String,
    default: null
  },

  // Link to Performance Review
  performanceReview: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'PerformanceReview',
    default: null
  },

  // Historical Data
  history: [{
    period: String,
    target: Number,
    actual: Number,
    score: Number,
    recordedAt: {
      type: Date,
      default: Date.now
    }
  }],

  // Additional Notes
  notes: {
    type: String,
    default: null
  },

  // Branch Reference
  branch: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Branch',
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
kpiSchema.index({ targetFor: 1, status: 1 });
kpiSchema.index({ organization: 1, status: 1 });
kpiSchema.index({ employee: 1, status: 1 });
kpiSchema.index({ department: 1, status: 1 });
kpiSchema.index({ period: 1, startDate: 1 });

// Update the updatedAt timestamp before saving
kpiSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  
  // Calculate score based on actual vs target
  if (this.target > 0) {
    const achievement = (this.actual / this.target) * 100;
    this.score = Math.min(100, achievement);
  }
  
  next();
});

// Virtual for performance level
kpiSchema.virtual('performanceLevel').get(function() {
  if (this.score >= this.thresholds.excellent) return 'excellent';
  if (this.score >= this.thresholds.good) return 'good';
  if (this.score >= this.thresholds.satisfactory) return 'satisfactory';
  return 'poor';
});

// Ensure virtuals are included in JSON
kpiSchema.set('toJSON', { virtuals: true });
kpiSchema.set('toObject', { virtuals: true });

module.exports = mongoose.model('KPI', kpiSchema);