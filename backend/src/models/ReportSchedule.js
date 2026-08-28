const mongoose = require('mongoose');

const reportScheduleSchema = new mongoose.Schema({
  // Organization Reference
  organization: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Organization',
    required: true
  },

  // Schedule Details
  name: {
    type: String,
    required: true,
    trim: true
  },
  scheduleCode: {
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

  // Report Configuration
  reportType: {
    type: String,
    enum: ['employee', 'attendance', 'leave', 'payroll', 'performance', 'training', 'recruitment', 'turnover', 'salary', 'custom'],
    required: true
  },
  reportTemplate: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Report',
    default: null
  },
  parameters: {
    type: mongoose.Schema.Types.Mixed,
    default: {}
  },

  // Schedule Configuration
  frequency: {
    type: String,
    enum: ['daily', 'weekly', 'bi_weekly', 'monthly', 'quarterly', 'yearly', 'custom'],
    required: true
  },
  cronExpression: {
    type: String,
    default: null
  },
  timezone: {
    type: String,
    default: 'UTC'
  },

  // Schedule Details
  dayOfWeek: {
    type: Number,
    min: 0,
    max: 6,
    default: null
  },
  dayOfMonth: {
    type: Number,
    min: 1,
    max: 31,
    default: null
  },
  monthOfYear: {
    type: Number,
    min: 1,
    max: 12,
    default: null
  },
  time: {
    type: String,
    default: '09:00'
  },

  // Recipients
  recipients: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }],
  emailSubject: {
    type: String,
    default: null
  },
  emailBody: {
    type: String,
    default: null
  },

  // Export Options
  exportFormat: {
    type: String,
    enum: ['pdf', 'excel', 'csv', 'json'],
    default: 'pdf'
  },
  includeCharts: {
    type: Boolean,
    default: true
  },

  // Status
  status: {
    type: String,
    enum: ['active', 'paused', 'inactive'],
    default: 'active'
  },
  lastRunAt: {
    type: Date,
    default: null
  },
  nextRunAt: {
    type: Date,
    default: null
  },

  // History
  history: [{
    runAt: Date,
    status: {
      type: String,
      enum: ['success', 'failed', 'skipped']
    },
    reportId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Report'
    },
    errorMessage: String
  }],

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
reportScheduleSchema.index({ organization: 1, status: 1 });
reportScheduleSchema.index({ scheduleCode: 1 }, { unique: true });
reportScheduleSchema.index({ status: 1, nextRunAt: 1 });

// Update the updatedAt timestamp before saving
reportScheduleSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

// Virtual for totalRuns
reportScheduleSchema.virtual('totalRuns').get(function() {
  return this.history.length;
});

// Virtual for successRate
reportScheduleSchema.virtual('successRate').get(function() {
  if (this.history.length === 0) return 0;
  const successful = this.history.filter(h => h.status === 'success').length;
  return (successful / this.history.length) * 100;
});

// Ensure virtuals are included in JSON
reportScheduleSchema.set('toJSON', { virtuals: true });
reportScheduleSchema.set('toObject', { virtuals: true });

module.exports = mongoose.model('ReportSchedule', reportScheduleSchema);