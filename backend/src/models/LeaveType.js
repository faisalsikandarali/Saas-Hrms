const mongoose = require('mongoose');

const leaveTypeSchema = new mongoose.Schema({
  // Basic Information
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
    default: null
  },

  // Organization Reference
  organization: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Organization',
    required: true
  },

  // Leave Rules
  annualLimit: {
    type: Number,
    required: true,
    min: 0
  },
  isPaid: {
    type: Boolean,
    default: true
  },
  carryForward: {
    enabled: {
      type: Boolean,
      default: false
    },
    maxDays: {
      type: Number,
      default: 0,
      min: 0
    },
    expiryMonths: {
      type: Number,
      default: 12,
      min: 1
    }
  },
  maxConsecutiveDays: {
    type: Number,
    default: 5,
    min: 1
  },
  minAdvanceNotice: {
    type: Number,
    default: 1,
    min: 0
  },
  requiresApproval: {
    type: Boolean,
    default: true
  },
  approvalLevels: {
    type: Number,
    enum: [1, 2],
    default: 1
  },
  allowedGenders: [{
    type: String,
    enum: ['male', 'female', 'other']
  }],
  requireDocument: {
    type: Boolean,
    default: false
  },
  documentTypes: [{
    type: String
  }],

  // Accrual Rules
  accrual: {
    enabled: {
      type: Boolean,
      default: false
    },
    frequency: {
      type: String,
      enum: ['monthly', 'quarterly', 'yearly'],
      default: 'yearly'
    },
    rate: {
      type: Number,
      default: 0,
      min: 0
    },
    prorated: {
      type: Boolean,
      default: false
    }
  },

  // Deduction Rules
  deduction: {
    fromAttendance: {
      type: Boolean,
      default: true
    },
    affectProbation: {
      type: Boolean,
      default: false
    }
  },

  // Holiday/Weekend Policy
  includeHolidays: {
    type: Boolean,
    default: false
  },
  includeWeekends: {
    type: Boolean,
    default: false
  },

  // Status
  status: {
    type: String,
    enum: ['active', 'inactive'],
    default: 'active'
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

// Update the updatedAt timestamp before saving
leaveTypeSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

module.exports = mongoose.model('LeaveType', leaveTypeSchema);