const mongoose = require('mongoose');

const reportSchema = new mongoose.Schema({
  // Organization Reference
  organization: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Organization',
    required: true
  },

  // Report Details
  name: {
    type: String,
    required: true,
    trim: true
  },
  reportCode: {
    type: String,
    required: true,
    unique: true,
    uppercase: true,
    trim: true
  },
  description: {
    type: String,
    default: null
  },

  // Report Type
  reportType: {
    type: String,
    enum: ['employee', 'attendance', 'leave', 'payroll', 'performance', 'training', 'recruitment', 'turnover', 'salary', 'custom'],
    required: true
  },
  category: {
    type: String,
    enum: ['operational', 'strategic', 'compliance', 'financial', 'analytical'],
    default: 'analytical'
  },

  // Report Parameters
  parameters: {
    dateRange: {
      startDate: Date,
      endDate: Date
    },
    filters: [{
      field: String,
      operator: {
        type: String,
        enum: ['equals', 'not_equals', 'contains', 'greater_than', 'less_than', 'between']
      },
      value: mongoose.Schema.Types.Mixed
    }],
    groupBy: [{
      field: String,
      label: String
    }],
    sortBy: [{
      field: String,
      order: {
        type: String,
        enum: ['asc', 'desc']
      }
    }]
  },

  // Report Data
  data: {
    type: mongoose.Schema.Types.Mixed,
    default: null
  },
  summary: {
    type: mongoose.Schema.Types.Mixed,
    default: null
  },
  charts: [{
    type: {
      type: String,
      enum: ['bar', 'line', 'pie', 'doughnut', 'area', 'scatter']
    },
    title: String,
    data: mongoose.Schema.Types.Mixed,
    config: mongoose.Schema.Types.Mixed
  }],

  // Export Options
  exportFormat: {
    type: String,
    enum: ['pdf', 'excel', 'csv', 'json'],
    default: 'pdf'
  },
  exportOptions: {
    includeCharts: {
      type: Boolean,
      default: true
    },
    includeSummary: {
      type: Boolean,
      default: true
    },
    pageSize: {
      type: String,
      enum: ['a4', 'letter', 'legal'],
      default: 'a4'
    },
    orientation: {
      type: String,
      enum: ['portrait', 'landscape'],
      default: 'portrait'
    }
  },

  // Status
  status: {
    type: String,
    enum: ['draft', 'generating', 'ready', 'failed'],
    default: 'draft'
  },
  generatedAt: {
    type: Date,
    default: null
  },
  generatedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    default: null
  },

  // File Storage
  fileUrl: {
    type: String,
    default: null
  },
  fileName: {
    type: String,
    default: null
  },
  fileSize: {
    type: Number,
    default: null
  },
  expiresAt: {
    type: Date,
    default: null
  },

  // Scheduling
  isScheduled: {
    type: Boolean,
    default: false
  },
  schedule: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'ReportSchedule',
    default: null
  },

  // Sharing
  sharedWith: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }],
  isPublic: {
    type: Boolean,
    default: false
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
reportSchema.index({ organization: 1, reportType: 1 });
reportSchema.index({ reportCode: 1 }, { unique: true });
reportSchema.index({ status: 1, createdAt: 1 });
reportSchema.index({ createdBy: 1, createdAt: 1 });

// Update the updatedAt timestamp before saving
reportSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

// Virtual for isExpired
reportSchema.virtual('isExpired').get(function() {
  if (!this.expiresAt) return false;
  return new Date() > this.expiresAt;
});

// Ensure virtuals are included in JSON
reportSchema.set('toJSON', { virtuals: true });
reportSchema.set('toObject', { virtuals: true });

module.exports = mongoose.model('Report', reportSchema);