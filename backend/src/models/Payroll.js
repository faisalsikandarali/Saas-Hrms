const mongoose = require('mongoose');

const payrollSchema = new mongoose.Schema({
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

  // Salary Structure Reference
  salaryStructure: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'SalaryStructure',
    required: true
  },

  // Pay Period
  payPeriod: {
    startDate: {
      type: Date,
      required: true
    },
    endDate: {
      type: Date,
      required: true
    },
    type: {
      type: String,
      enum: ['monthly', 'bi_weekly', 'weekly', 'custom'],
      default: 'monthly'
    }
  },

  // Attendance Data
  attendanceData: {
    totalDays: {
      type: Number,
      default: 0
    },
    presentDays: {
      type: Number,
      default: 0
    },
    absentDays: {
      type: Number,
      default: 0
    },
    lateDays: {
      type: Number,
      default: 0
    },
    halfDays: {
      type: Number,
      default: 0
    },
    workingHours: {
      type: Number,
      default: 0
    },
    overtimeHours: {
      type: Number,
      default: 0
    },
    regularOvertimeHours: {
      type: Number,
      default: 0
    },
    doubleOvertimeHours: {
      type: Number,
      default: 0
    }
  },

  // Leave Data
  leaveData: {
    paidLeaveDays: {
      type: Number,
      default: 0
    },
    unpaidLeaveDays: {
      type: Number,
      default: 0
    },
    totalLeaveDays: {
      type: Number,
      default: 0
    }
  },

  // Earnings
  earnings: {
    basicSalary: {
      type: Number,
      required: true,
      min: 0
    },
    allowances: [{
      id: String,
      name: String,
      amount: Number
    }],
    totalAllowances: {
      type: Number,
      default: 0
    },
    overtime: {
      regularHours: {
        type: Number,
        default: 0
      },
      regularAmount: {
        type: Number,
        default: 0
      },
      doubleHours: {
        type: Number,
        default: 0
      },
      doubleAmount: {
        type: Number,
        default: 0
      },
      totalHours: {
        type: Number,
        default: 0
      },
      totalAmount: {
        type: Number,
        default: 0
      }
    },
    bonus: [{
      id: String,
      name: String,
      amount: Number,
      type: String
    }],
    totalBonus: {
      type: Number,
      default: 0
    },
    otherEarnings: {
      type: Number,
      default: 0
    },
    grossSalary: {
      type: Number,
      required: true
    }
  },

  // Deductions
  deductions: {
    tax: {
      taxableAmount: {
        type: Number,
        default: 0
      },
      taxAmount: {
        type: Number,
        default: 0
      },
      taxRate: {
        type: Number,
        default: 0
      }
    },
    unpaidLeaveDeduction: {
      days: {
        type: Number,
        default: 0
      },
      amount: {
        type: Number,
        default: 0
      }
    },
    loan: [{
      id: String,
      name: String,
      amount: Number,
      installment: Number
    }],
    totalLoan: {
      type: Number,
      default: 0
    },
    insurance: {
      type: Number,
      default: 0
    },
    providentFund: {
      type: Number,
      default: 0
    },
    otherDeductions: [{
      id: String,
      name: String,
      amount: Number
    }],
    totalOtherDeductions: {
      type: Number,
      default: 0
    },
    totalDeductions: {
      type: Number,
      required: 0
    }
  },

  // Net Salary
  netSalary: {
    type: Number,
    required: true
  },

  // Payment Status
  paymentStatus: {
    type: String,
    enum: ['pending', 'processing', 'paid', 'failed', 'cancelled'],
    default: 'pending'
  },

  // Payment Details
  paymentDetails: {
    paymentMethod: {
      type: String,
      enum: ['bank_transfer', 'cash', 'check', 'other'],
      default: 'bank_transfer'
    },
    bankAccount: {
      accountNumber: String,
      bankName: String,
      ifscCode: String,
      accountHolder: String
    },
    transactionId: {
      type: String,
      default: null
    },
    paymentDate: {
      type: Date,
      default: null
    },
    processedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null
    }
  },

  // Payslip Reference
  payslip: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Payslip',
    default: null
  },

  // Status
  status: {
    type: String,
    enum: ['draft', 'calculated', 'finalized', 'paid'],
    default: 'draft'
  },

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
  finalizedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    default: null
  },
  finalizedAt: {
    type: Date,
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
payrollSchema.index({ employee: 1, 'payPeriod.startDate': 1 });
payrollSchema.index({ organization: 1, 'payPeriod.startDate': 1 });
payrollSchema.index({ status: 1, 'payPeriod.startDate': 1 });
payrollSchema.index({ paymentStatus: 1 });

// Update the updatedAt timestamp before saving
payrollSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

// Virtual for total earnings
payrollSchema.virtual('totalEarnings').get(function() {
  return this.earnings.basicSalary + 
         this.earnings.totalAllowances + 
         this.earnings.overtime.totalAmount + 
         this.earnings.totalBonus + 
         this.earnings.otherEarnings;
});

// Ensure virtuals are included in JSON
payrollSchema.set('toJSON', { virtuals: true });
payrollSchema.set('toObject', { virtuals: true });

module.exports = mongoose.model('Payroll', payrollSchema);