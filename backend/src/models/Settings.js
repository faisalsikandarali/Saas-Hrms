const mongoose = require('mongoose');

const settingsSchema = new mongoose.Schema({
  // Organization Reference
  organization: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Organization',
    required: true
  },

  // Settings Category
  category: {
    type: String,
    enum: ['organization', 'user', 'role', 'attendance', 'leave', 'payroll', 'notification', 'email', 'security', 'system'],
    required: true
  },

  // Settings Key
  key: {
    type: String,
    required: true,
    trim: true
  },

  // Settings Value
  value: {
    type: mongoose.Schema.Types.Mixed,
    required: true
  },

  // Settings Details
  label: {
    type: String,
    required: true
  },
  description: {
    type: String,
    default: null
  },
  dataType: {
    type: String,
    enum: ['string', 'number', 'boolean', 'object', 'array', 'date'],
    required: true
  },

  // Validation
  validation: {
    required: {
      type: Boolean,
      default: false
    },
    min: {
      type: Number,
      default: null
    },
    max: {
      type: Number,
      default: null
    },
    pattern: {
      type: String,
      default: null
    },
    enum: [{
      type: String
    }]
  },

  // Access Control
  isPublic: {
    type: Boolean,
    default: false
  },
  canBeOverridden: {
    type: Boolean,
    default: false
  },
  overrideBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    default: null
  },

  // Grouping
  group: {
    type: String,
    default: null
  },
  order: {
    type: Number,
    default: 0
  },

  // Status
  status: {
    type: String,
    enum: ['active', 'inactive'],
    default: 'active'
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

// Compound index for organization + category + key
settingsSchema.index({ organization: 1, category: 1, key: 1 }, { unique: true });
settingsSchema.index({ category: 1, status: 1 });
settingsSchema.index({ group: 1, order: 1 });

// Update the updatedAt timestamp before saving
settingsSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

// Ensure virtuals are included in JSON
settingsSchema.set('toJSON', { virtuals: true });
settingsSchema.set('toObject', { virtuals: true });

module.exports = mongoose.model('Settings', settingsSchema);