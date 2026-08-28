const mongoose = require('mongoose');

const payslipSchema = new mongoose.Schema({
  // Payroll Reference
  payroll: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Payroll',
    required: true
  },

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

  // Payslip Number
  payslipNumber: {
    type: String,
    required: true,
    unique: true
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

  // Employee Information (Snapshot)
  employeeInfo: {
    employeeId: {
      type: String,
      required: true
    },
    fullName: {
      type: String,
      required: true
    },
    email: {
      type: String,
      required: true
    },
    designation: {
      type: String,
      required: true
    },
    department: {
      type: String,
      required: true
    },
    joinDate: {
      type: Date,
      required: true
    },
    bankAccount: {
      accountNumber: String,
      bankName: String,
      ifscCode: String
    }
  },

  // Earnings Section
  earnings: {
    basicSalary: {
      type: Number,
      required: true
    },
    allowances: [{
      name: String,
      amount: Number,
      type: String
    }],
    overtime: {
      regularHours: Number,
      regularAmount: Number,
      doubleHours: Number,
      doubleAmount: Number,
      totalAmount: Number
    },
    bonus: [{
      name: String,
      amount: Number,
      type: String
    }],
    otherEarnings: [{
      name: String,
      amount: Number
    }],
    totalEarnings: {
      type: Number,
      required: true
    }
  },

  // Deductions Section
  deductions: {
    tax: {
      taxableAmount: Number,
      taxAmount: Number,
      taxRate: Number
    },
    unpaidLeave: {
      days: Number,
      amount: Number
    },
    loan: [{
      name: String,
      amount: Number,
      installment: Number
    }],
    insurance: Number,
    providentFund: Number,
    otherDeductions: [{
      name: String,
      amount: Number
    }],
    totalDeductions: {
      type: Number,
      required: true
    }
  },

  // Salary Summary
  summary: {
    grossSalary: {
      type: Number,
      required: true
    },
    totalDeductions: {
      type: Number,
      required: true
    },
    netSalary: {
      type: Number,
      required: true
    },
    currency: {
      type: String,
      default: 'USD'
    },
    paidAmount: {
      type: Number,
      default: 0
    },
    pendingAmount: {
      type: Number,
      default: 0
    }
  },

  // YTD (Year to Date) Summary
  ytdSummary: {
    grossSalary: {
      type: Number,
      default: 0
    },
    totalDeductions: {
      type: Number,
      default: 0
    },
    netSalary: {
      type: Number,
      default: 0
    },
    taxPaid: {
      type: Number,
      default: 0
    }
  },

  // Payment Information
  paymentInfo: {
    paymentMethod: {
      type: String,
      enum: ['bank_transfer', 'cash', 'check', 'other'],
      default: 'bank_transfer'
    },
    paymentDate: {
      type: Date,
      default: null
    },
    transactionId: {
      type: String,
      default: null
    },
    paymentStatus: {
      type: String,
      enum: ['pending', 'processing', 'paid', 'failed', 'cancelled'],
      default: 'pending'
    }
  },

  // Generation Information
  generatedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  generatedAt: {
    type: Date,
    default: Date.now
  },

  // Payslip Status
  status: {
    type: String,
    enum: ['generated', 'sent', 'viewed', 'downloaded'],
    default: 'generated'
  },

  // Additional Notes
  notes: {
    type: String,
    default: null
  },

  // Company Information (Snapshot)
  companyInfo: {
    name: {
      type: String,
      required: true
    },
    logo: String,
    address: String,
    contact: String,
    email: String
  },

  // Audit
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
payslipSchema.index({ employee: 1, 'payPeriod.startDate': 1 });
payslipSchema.index({ organization: 1, 'payPeriod.startDate': 1 });
payslipSchema.index({ payslipNumber: 1 }, { unique: true });

// Update the updatedAt timestamp before saving
payslipSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

// Generate payslip number before saving
payslipSchema.pre('save', async function(next) {
  if (!this.payslipNumber) {
    const year = new Date().getFullYear();
    const month = new Date().getMonth() + 1;
    const count = await this.constructor.countDocuments({
      'payPeriod.startDate': { $gte: new Date(year, month - 1, 1) }
    });
    this.payslipNumber = `PSL${year}${String(month).padStart(2, '0')}${String(count + 1).padStart(4, '0')}`;
  }
  next();
});

// Ensure virtuals are included in JSON
payslipSchema.set('toJSON', { virtuals: true });
payslipSchema.set('toObject', { virtuals: true });

module.exports = mongoose.model('Payslip', payslipSchema);