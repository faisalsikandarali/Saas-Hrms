const mongoose = require('mongoose');

const subscriptionSchema = new mongoose.Schema({
  organization: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Organization',
    required: true,
    unique: true
  },
  plan: {
    type: String,
    enum: ['starter', 'growth', 'enterprise'],
    default: 'growth'
  },
  billingCycle: {
    type: String,
    enum: ['monthly', 'annual'],
    default: 'monthly'
  },
  pricePKR: {
    type: Number,
    required: true,
    default: 18000
  },
  maxEmployees: {
    type: Number,
    required: true,
    default: 200
  },
  features: {
    faceBiometrics: { type: Boolean, default: true },
    dualRateOvertime: { type: Boolean, default: true },
    payrollEngine: { type: Boolean, default: true },
    kpiPerformance: { type: Boolean, default: true },
    multiBranch: { type: Boolean, default: true },
    auditLogs: { type: Boolean, default: true },
    aiCopilot: { type: Boolean, default: true }
  },
  status: {
    type: String,
    enum: ['trial', 'active', 'past_due', 'suspended', 'cancelled'],
    default: 'active'
  },
  trialEndsAt: {
    type: Date,
    default: () => new Date(Date.now() + 14 * 24 * 60 * 60 * 1000) // 14-day trial
  },
  currentPeriodStart: {
    type: Date,
    default: Date.now
  },
  currentPeriodEnd: {
    type: Date,
    default: () => new Date(Date.now() + 30 * 24 * 60 * 60 * 1000) // 30-day billing period
  },
  autoRenew: {
    type: Boolean,
    default: true
  },
  invoices: [{
    invoiceNumber: { type: String },
    amountPKR: { type: Number },
    date: { type: Date, default: Date.now },
    status: { type: String, enum: ['paid', 'pending', 'failed'], default: 'paid' },
    paymentMethod: { type: String, default: 'Bank Transfer / Direct Debit' }
  }],
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

// Update timestamp
subscriptionSchema.pre('save', function(next) {
  this.updatedAt = new Date();
  next();
});

module.exports = mongoose.model('Subscription', subscriptionSchema);
