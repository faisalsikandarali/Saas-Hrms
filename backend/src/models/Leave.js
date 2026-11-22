const mongoose = require('mongoose');

const leaveSchema = new mongoose.Schema({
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

  // Leave Type Reference
  leaveType: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'LeaveType',
    required: true
  },

  // Leave Dates
  startDate: {
    type: Date,
    required: true
  },
  endDate: {
    type: Date,
    required: true
  },
  totalDays: {
    type: Number,
    required: true,
    min: 0.5
  },

  // Leave Details
  reason: {
    type: String,
    required: true
  },
  notes: {
    type: String,
    default: null
  },

  // Contact During Leave
  emergencyContact: {
    name: {
      type: String,
      default: null
    },
    phone: {
      type: String,
      default: null
    },
    email: {
      type: String,
      default: null
    }
  },

  // Handover Information
  handover: {
    to: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Employee',
      default: null
    },
    description: {
      type: String,
      default: null
    }
  },

  // Approval Workflow
  approvalLevel: {
    type: Number,
    enum: [1, 2],
    default: 1
  },
  approvals: [{
    level: {
      type: Number,
      required: true
    },
    approver: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Employee',
      default: null,
      required: false
    },
    approverRole: {
      type: String,
      enum: ['dept_manager', 'hr_manager', 'company_admin', 'super_admin'],
      required: true
    },
    status: {
      type: String,
      enum: ['pending', 'approved', 'rejected'],
      default: 'pending'
    },
    comments: {
      type: String,
      default: null
    },
    actionDate: {
      type: Date,
      default: null
    }
  }],
  currentApprovalLevel: {
    type: Number,
    default: 1
  },

  // Overall Status
  status: {
    type: String,
    enum: ['pending', 'approved', 'rejected', 'cancelled', 'withdrawn'],
    default: 'pending'
  },

  // Rejection/Cancellation Details
  rejectionReason: {
    type: String,
    default: null
  },
  cancellationReason: {
    type: String,
    default: null
  },
  cancelledBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Employee',
    default: null
  },
  cancelledAt: {
    type: Date,
    default: null
  },

  // Document Attachments
  documents: [{
    name: {
      type: String,
      required: true
    },
    url: {
      type: String,
      required: true
    },
    uploadedAt: {
      type: Date,
      default: Date.now
    }
  }],

  // Balance Deduction
  balanceDeducted: {
    type: Boolean,
    default: false
  },
  balanceDeductedAt: {
    type: Date,
    default: null
  },

  // Attendance Integration
  attendanceRecords: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Attendance'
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

  // Replacement/Temporary Staff
  replacement: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Employee',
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
leaveSchema.index({ employee: 1, startDate: 1 });
leaveSchema.index({ organization: 1, status: 1 });
leaveSchema.index({ status: 1, startDate: 1 });
leaveSchema.index({ leaveType: 1, status: 1 });

// Update the updatedAt timestamp before saving
leaveSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

// Virtual for isApproved
leaveSchema.virtual('isApproved').get(function() {
  return this.status === 'approved';
});

// Virtual for isRejected
leaveSchema.virtual('isRejected').get(function() {
  return this.status === 'rejected';
});

// Virtual for isPending
leaveSchema.virtual('isPending').get(function() {
  return this.status === 'pending';
});

// Virtual for allApprovalsComplete
leaveSchema.virtual('allApprovalsComplete').get(function() {
  if (this.approvalLevel === 1) {
    return this.approvals.length > 0 && this.approvals[0].status !== 'pending';
  }
  return this.approvals.length === 2 && 
         this.approvals.every(a => a.status !== 'pending');
});

// Ensure virtuals are included in JSON
leaveSchema.set('toJSON', { virtuals: true });
leaveSchema.set('toObject', { virtuals: true });

module.exports = mongoose.model('Leave', leaveSchema);