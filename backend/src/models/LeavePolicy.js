const mongoose = require('mongoose');

const leavePolicySchema = new mongoose.Schema({
  // Organization Reference
  organization: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Organization',
    required: true
  },

  // Policy Details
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

  // Leave Type
  leaveType: {
    type: String,
    enum: ['annual', 'sick', 'casual', 'maternity', 'paternity', 'unpaid', 'emergency', 'study', 'bereavement', 'compensatory', 'other'],
    required: true
  },

  // Policy Scope
  scope: {
    type: String,
    enum: ['all_employees', 'specific_departments', 'specific_employees', 'employment_type'],
    required: true,
    default: 'all_employees'
  },
  applicableDepartments: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Department'
  }],
  applicableEmployees: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Employee'
  }],
  applicableEmploymentTypes: [{
    type: String,
    enum: ['full_time', 'part_time', 'contract', 'intern', 'temporary']
  }],

  // Leave Entitlement
  entitlement: {
    daysPerYear: {
      type: Number,
      required: true,
      default: 0
    },
    daysPerMonth: {
      type: Number,
      default: null
    },
    accrualType: {
      type: String,
      enum: ['yearly', 'monthly', 'quarterly', 'on_request'],
      default: 'yearly'
    },
    proRated: {
      type: Boolean,
      default: false
    }
  },

  // Carry Forward
  carryForward: {
    enabled: {
      type: Boolean,
      default: false
    },
    maxDays: {
      type: Number,
      default: 0
    },
    expiryPeriod: {
      type: Number,
      default: 3
    },
    expiryUnit: {
      type: String,
      enum: ['days', 'months'],
      default: 'months'
    }
  },

  // Leave Request Rules
  requestRules: {
    minNoticeDays: {
      type: Number,
      default: 0
    },
    maxConsecutiveDays: {
      type: Number,
      default: null
    },
    minConsecutiveDays: {
      type: Number,
      default: 1
    },
    requireReason: {
      type: Boolean,
      default: true
    },
    requireAttachment: {
      type: Boolean,
      default: false
    },
    attachmentTypes: [{
      type: String,
      enum: ['medical_certificate', 'other_document']
    }]
  },

  // Approval Workflow
  approvalWorkflow: {
    type: String,
    enum: ['manager', 'hr', 'manager_then_hr', 'custom'],
    default: 'manager'
  },
  approvers: [{
    approver: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Employee'
    },
    order: {
      type: Number,
      default: 1
    },
    isMandatory: {
      type: Boolean,
      default: true
    }
  }],
  autoApproval: {
    enabled: {
      type: Boolean,
      default: false
    },
    maxDays: {
      type: Number,
      default: 0
    }
  },

  // Encashment
  encashment: {
    enabled: {
      type: Boolean,
      default: false
    },
    maxDays: {
      type: Number,
      default: 0
    },
    calculationMethod: {
      type: String,
      enum: ['basic_salary', 'gross_salary', 'custom'],
      default: 'basic_salary'
    },
    payoutRatio: {
      type: Number,
      default: 1
    }
  },

  // Negative Balance
  negativeBalance: {
    allowed: {
      type: Boolean,
      default: false
    },
    maxDays: {
      type: Number,
      default: 0
    },
    recoveryMethod: {
      type: String,
      enum: ['next_month', 'salary_deduction', 'manual'],
      default: 'next_month'
    }
  },

  // Probation Period Rules
  probationRules: {
    applicable: {
      type: Boolean,
      default: true
    },
    entitlementRatio: {
      type: Number,
      default: 0.5
    }
  },

  // Documentation Requirements
  documentation: {
    medicalCertificateRequired: {
      type: Boolean,
      default: false
    },
    certificateForDays: {
      type: Number,
      default: 3
    },
    otherDocuments: [{
      type: String
    }]
  },

  // Working Days Calculation
  workingDaysCalculation: {
    type: String,
    enum: ['calendar_days', 'working_days', 'custom'],
    default: 'working_days'
  },
  includeWeekends: {
    type: Boolean,
    default: false
  },
  includeHolidays: {
    type: Boolean,
    default: false
  },

  // Gender Specific (for maternity/paternity)
  genderSpecific: {
    enabled: {
      type: Boolean,
      default: false
    },
    applicableGender: {
      type: String,
      enum: ['male', 'female', 'other'],
      default: null
    }
  },

  // Service Period Requirements
  servicePeriod: {
    minMonths: {
      type: Number,
      default: 0
    },
    maxMonths: {
      type: Number,
      default: null
    }
  },

  // Status
  status: {
    type: String,
    enum: ['active', 'inactive', 'archived'],
    default: 'active'
  },
  effectiveDate: {
    type: Date,
    required: true,
    default: Date.now
  },
  expiryDate: {
    type: Date,
    default: null
  },

  // Branch/Department References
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
leavePolicySchema.index({ organization: 1, status: 1 });
leavePolicySchema.index({ leaveType: 1, status: 1 });
leavePolicySchema.index({ code: 1 }, { unique: true });
leavePolicySchema.index({ effectiveDate: 1, expiryDate: 1 });

// Update the updatedAt timestamp before saving
leavePolicySchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

// Virtual for isExpired
leavePolicySchema.virtual('isExpired').get(function() {
  if (!this.expiryDate) return false;
  return new Date() > this.expiryDate;
});

// Virtual for isActive
leavePolicySchema.virtual('isActive').get(function() {
  return this.status === 'active' && !this.isExpired;
});

// Ensure virtuals are included in JSON
leavePolicySchema.set('toJSON', { virtuals: true });
leavePolicySchema.set('toObject', { virtuals: true });

module.exports = mongoose.model('LeavePolicy', leavePolicySchema);