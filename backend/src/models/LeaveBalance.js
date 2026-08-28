const mongoose = require('mongoose');

const leaveBalanceSchema = new mongoose.Schema({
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

  // Balance Information
  allocated: {
    type: Number,
    required: true,
    default: 0
  },
  used: {
    type: Number,
    required: true,
    default: 0
  },
  pending: {
    type: Number,
    required: true,
    default: 0
  },
  remaining: {
    type: Number,
    required: true,
    default: 0
  },

  // Carry Forward
  carriedForward: {
    type: Number,
    default: 0
  },
  carriedForwardExpiry: {
    type: Date,
    default: null
  },

  // Yearly Reset
  year: {
    type: Number,
    required: true
  },

  // Audit
  balanceHistory: [{
    date: {
      type: Date,
      default: Date.now
    },
    action: {
      type: String,
      enum: ['allocated', 'used', 'refunded', 'carried_forward', 'expired', 'adjusted']
    },
    days: {
      type: Number,
      required: true
    },
    previousBalance: {
      type: Number,
      required: true
    },
    newBalance: {
      type: Number,
      required: true
    },
    reference: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Leave',
      default: null
    },
    notes: {
      type: String,
      default: null
    },
    updatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null
    }
  }],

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
leaveBalanceSchema.index({ employee: 1, leaveType: 1, year: 1 }, { unique: true });
leaveBalanceSchema.index({ organization: 1, year: 1 });

// Update the updatedAt timestamp before saving
leaveBalanceSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  
  // Calculate remaining balance
  this.remaining = this.allocated + this.carriedForward - this.used - this.pending;
  
  next();
});

// Virtual for total available
leaveBalanceSchema.virtual('totalAvailable').get(function() {
  return this.allocated + this.carriedForward - this.used;
});

// Ensure virtuals are included in JSON
leaveBalanceSchema.set('toJSON', { virtuals: true });
leaveBalanceSchema.set('toObject', { virtuals: true });

module.exports = mongoose.model('LeaveBalance', leaveBalanceSchema);