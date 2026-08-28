const mongoose = require('mongoose');

const salaryStructureSchema = new mongoose.Schema({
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

  // Basic Salary
  basicSalary: {
    type: Number,
    required: true,
    min: 0
  },

  // Currency
  currency: {
    type: String,
    default: 'USD'
  },

  // Allowances (Dynamic Structure)
  allowances: [{
    id: {
      type: String,
      default: () => new mongoose.Types.ObjectId().toString()
    },
    name: {
      type: String,
      required: true
    },
    type: {
      type: String,
      enum: ['fixed', 'percentage', 'variable'],
      required: true
    },
    amount: {
      type: Number,
      required: true,
      min: 0
    },
    description: {
      type: String,
      default: null
    },
    isTaxable: {
      type: Boolean,
      default: true
    },
    category: {
      type: String,
      enum: ['house', 'transport', 'medical', 'food', 'education', 'other'],
      default: 'other'
    }
  }],

  // Deductions (Dynamic Structure)
  deductions: [{
    id: {
      type: String,
      default: () => new mongoose.Types.ObjectId().toString()
    },
    name: {
      type: String,
      required: true
    },
    type: {
      type: String,
      enum: ['fixed', 'percentage', 'variable'],
      required: true
    },
    amount: {
      type: Number,
      required: true,
      min: 0
    },
    description: {
      type: String,
      default: null
    },
    category: {
      type: String,
      enum: ['tax', 'loan', 'advance', 'insurance', 'provident_fund', 'other'],
      default: 'other'
    },
    isRecurring: {
      type: Boolean,
      default: false
    }
  }],

  // Overtime Configuration
  overtime: {
    enabled: {
      type: Boolean,
      default: true
    },
    regularRate: {
      type: Number,
      default: 1.5,
      min: 1,
      max: 3
    },
    doubleRate: {
      type: Number,
      default: 2.0,
      min: 1,
      max: 3
    },
    hourlyRate: {
      type: Number,
      default: 0,
      min: 0
    }
  },

  // Bonus/Incentives Configuration
  bonus: {
    enabled: {
      type: Boolean,
      default: true
    },
    types: [{
      name: {
        type: String,
        required: true
      },
      amount: {
        type: Number,
        default: 0
      },
      percentage: {
        type: Number,
        default: 0
      },
      criteria: {
        type: String,
        default: null
      }
    }]
  },

  // Tax Configuration
  tax: {
    enabled: {
      type: Boolean,
      default: true
    },
    taxBracket: {
      type: String,
      enum: ['progressive', 'flat', 'custom'],
      default: 'progressive'
    },
    taxRate: {
      type: Number,
      default: 0,
      min: 0,
      max: 100
    },
    taxSlabs: [{
      min: {
        type: Number,
        required: true
      },
      max: {
        type: Number,
        default: null
      },
      rate: {
        type: Number,
        required: true,
        min: 0,
        max: 100
      }
    }],
    exemptions: [{
      name: String,
      amount: Number
    }]
  },

  // Unpaid Leave Deduction
  unpaidLeaveDeduction: {
    enabled: {
      type: Boolean,
      default: true
    },
    dailyRate: {
      type: Number,
      default: 0
    },
    hourlyRate: {
      type: Number,
      default: 0
    }
  },

  // Effective Date
  effectiveDate: {
    type: Date,
    required: true
  },

  // Expiry Date (for temporary structures)
  expiryDate: {
    type: Date,
    default: null
  },

  // Status
  status: {
    type: String,
    enum: ['active', 'inactive', 'expired'],
    default: 'active'
  },

  // Salary History
  history: [{
    id: {
      type: String,
      default: () => new mongoose.Types.ObjectId().toString()
    },
    effectiveDate: {
      type: Date,
      required: true
    },
    basicSalary: {
      type: Number,
      required: true
    },
    allowances: [mongoose.Schema.Types.Mixed],
    deductions: [mongoose.Schema.Types.Mixed],
    reason: {
      type: String,
      required: true
    },
    updatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    updatedAt: {
      type: Date,
      default: Date.now
    }
  }],

  // Additional Notes
  notes: {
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
salaryStructureSchema.index({ employee: 1, status: 1 });
salaryStructureSchema.index({ organization: 1, status: 1 });
salaryStructureSchema.index({ effectiveDate: 1, status: 1 });

// Update the updatedAt timestamp before saving
salaryStructureSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

// Virtual for total allowances
salaryStructureSchema.virtual('totalAllowances').get(function() {
  return this.allowances.reduce((total, allowance) => {
    return total + (allowance.amount || 0);
  }, 0);
});

// Virtual for total deductions
salaryStructureSchema.virtual('totalDeductions').get(function() {
  return this.deductions.reduce((total, deduction) => {
    return total + (deduction.amount || 0);
  }, 0);
});

// Virtual for gross salary
salaryStructureSchema.virtual('grossSalary').get(function() {
  return this.basicSalary + this.totalAllowances;
});

// Ensure virtuals are included in JSON
salaryStructureSchema.set('toJSON', { virtuals: true });
salaryStructureSchema.set('toObject', { virtuals: true });

module.exports = mongoose.model('SalaryStructure', salaryStructureSchema);