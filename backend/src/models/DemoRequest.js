const mongoose = require('mongoose');

const demoRequestSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  email: {
    type: String,
    required: true,
    lowercase: true,
    trim: true
  },
  company: {
    type: String,
    required: true,
    trim: true
  },
  phone: {
    type: String,
    required: true,
    trim: true
  },
  employeeCount: {
    type: String,
    enum: ['1-50', '51-200', '201-500', '500+'],
    default: '1-50'
  },
  selectedModules: [{
    type: String
  }],
  preferredDate: {
    type: Date
  },
  preferredTime: {
    type: String
  },
  notes: {
    type: String,
    trim: true
  },
  status: {
    type: String,
    enum: ['new', 'contacted', 'demo_scheduled', 'closed_won', 'closed_lost'],
    default: 'new'
  },
  plan: {
    type: String,
    enum: ['starter', 'growth', 'enterprise'],
    default: 'growth'
  },
  tenantCreated: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Organization',
    default: null
  },
  adminUserCreated: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    default: null
  },
  internalNotes: {
    type: String,
    default: ''
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('DemoRequest', demoRequestSchema);
