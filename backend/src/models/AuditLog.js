const mongoose = require('mongoose');

const auditLogSchema = new mongoose.Schema({
  // Organization Reference
  organization: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Organization',
    required: true
  },

  // User Reference
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  userName: {
    type: String,
    required: true
  },
  userEmail: {
    type: String,
    required: true
  },

  // Action Details
  action: {
    type: String,
    required: true,
    trim: true
  },
  module: {
    type: String,
    required: true,
    enum: ['organization', 'branch', 'department', 'designation', 'team', 'employee', 'shift', 'attendance', 'leave', 'payroll', 'performance', 'training', 'recruitment', 'reports', 'settings', 'auth', 'other'],
    required: true
  },
  subModule: {
    type: String,
    default: null
  },

  // Entity Details
  entityType: {
    type: String,
    required: true
  },
  entityId: {
    type: String,
    required: true
  },
  entityName: {
    type: String,
    default: null
  },

  // Operation Type
  operation: {
    type: String,
    enum: ['create', 'read', 'update', 'delete', 'login', 'logout', 'export', 'import', 'approve', 'reject', 'other'],
    required: true
  },

  // Changes
  changes: {
    before: {
      type: mongoose.Schema.Types.Mixed,
      default: null
    },
    after: {
      type: mongoose.Schema.Types.Mixed,
      default: null
    },
    diff: [{
      field: String,
      oldValue: mongoose.Schema.Types.Mixed,
      newValue: mongoose.Schema.Types.Mixed
    }]
  },

  // Request Details
  requestDetails: {
    method: {
      type: String,
      enum: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
      default: null
    },
    endpoint: {
      type: String,
      default: null
    },
    ipAddress: {
      type: String,
      default: null
    },
    userAgent: {
      type: String,
      default: null
    },
    headers: {
      type: mongoose.Schema.Types.Mixed,
      default: null
    }
  },

  // Response Details
  responseDetails: {
    statusCode: {
      type: Number,
      default: null
    },
    responseTime: {
      type: Number,
      default: null
    },
    errorMessage: {
      type: String,
      default: null
    }
  },

  // Status
  status: {
    type: String,
    enum: ['success', 'failure', 'error'],
    required: true,
    default: 'success'
  },

  // Severity
  severity: {
    type: String,
    enum: ['low', 'medium', 'high', 'critical'],
    default: 'low'
  },

  // Additional Context
  context: {
    type: mongoose.Schema.Types.Mixed,
    default: null
  },
  description: {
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

  // Timestamp
  timestamp: {
    type: Date,
    required: true,
    default: Date.now
  }
});

// Indexes for efficient queries
auditLogSchema.index({ organization: 1, timestamp: -1 });
auditLogSchema.index({ user: 1, timestamp: -1 });
auditLogSchema.index({ module: 1, timestamp: -1 });
auditLogSchema.index({ operation: 1, timestamp: -1 });
auditLogSchema.index({ entityType: 1, entityId: 1, timestamp: -1 });
auditLogSchema.index({ status: 1, timestamp: -1 });
auditLogSchema.index({ severity: 1, timestamp: -1 });

// Ensure virtuals are included in JSON
auditLogSchema.set('toJSON', { virtuals: true });
auditLogSchema.set('toObject', { virtuals: true });

module.exports = mongoose.model('AuditLog', auditLogSchema);