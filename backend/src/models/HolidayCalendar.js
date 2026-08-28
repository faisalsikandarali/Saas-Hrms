const mongoose = require('mongoose');

const holidayCalendarSchema = new mongoose.Schema({
  // Organization Reference
  organization: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Organization',
    required: true
  },

  // Calendar Details
  name: {
    type: String,
    required: true,
    trim: true
  },
  calendarCode: {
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

  // Year
  year: {
    type: Number,
    required: true
  },

  // Holidays
  holidays: [{
    id: {
      type: String,
      default: () => new mongoose.Types.ObjectId().toString()
    },
    name: {
      type: String,
      required: true
    },
    date: {
      type: Date,
      required: true
    },
    type: {
      type: String,
      enum: ['public', 'religious', 'national', 'regional', 'company', 'optional'],
      required: true,
      default: 'public'
    },
    isRecurring: {
      type: Boolean,
      default: false
    },
    recurringPattern: {
      type: String,
      enum: ['yearly', 'monthly', 'custom'],
      default: null
    },
    isPaid: {
      type: Boolean,
      default: true
    },
    isOptional: {
      type: Boolean,
      default: false
    },
    affectsWorkingDays: {
      type: Boolean,
      default: true
    },
    location: {
      type: String,
      default: null
    },
    notes: {
      type: String,
      default: null
    }
  }],

  // Calendar Scope
  scope: {
    type: String,
    enum: ['all_employees', 'specific_branches', 'specific_departments', 'specific_teams'],
    required: true,
    default: 'all_employees'
  },
  applicableBranches: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Branch'
  }],
  applicableDepartments: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Department'
  }],
  applicableTeams: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Team'
  }],

  // Working Days Configuration
  workingDays: {
    monday: {
      type: Boolean,
      default: true
    },
    tuesday: {
      type: Boolean,
      default: true
    },
    wednesday: {
      type: Boolean,
      default: true
    },
    thursday: {
      type: Boolean,
      default: true
    },
    friday: {
      type: Boolean,
      default: true
    },
    saturday: {
      type: Boolean,
      default: false
    },
    sunday: {
      type: Boolean,
      default: false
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

  // Branch Reference
  branch: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Branch',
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
holidayCalendarSchema.index({ organization: 1, year: 1, status: 1 });
holidayCalendarSchema.index({ calendarCode: 1 }, { unique: true });
holidayCalendarSchema.index({ 'holidays.date': 1, status: 1 });

// Update the updatedAt timestamp before saving
holidayCalendarSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

// Virtual for totalHolidays
holidayCalendarSchema.virtual('totalHolidays').get(function() {
  return this.holidays.length;
});

// Virtual for paidHolidays
holidayCalendarSchema.virtual('paidHolidays').get(function() {
  return this.holidays.filter(h => h.isPaid).length;
});

// Virtual for unpaidHolidays
holidayCalendarSchema.virtual('unpaidHolidays').get(function() {
  return this.holidays.filter(h => !h.isPaid).length;
});

// Virtual for isExpired
holidayCalendarSchema.virtual('isExpired').get(function() {
  if (!this.expiryDate) return false;
  return new Date() > this.expiryDate;
});

// Ensure virtuals are included in JSON
holidayCalendarSchema.set('toJSON', { virtuals: true });
holidayCalendarSchema.set('toObject', { virtuals: true });

module.exports = mongoose.model('HolidayCalendar', holidayCalendarSchema);