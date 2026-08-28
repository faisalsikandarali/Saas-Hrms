const mongoose = require('mongoose');

const shiftSchema = new mongoose.Schema({
  // Basic Information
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

  // Organization Reference
  organization: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Organization',
    required: true
  },

  // Shift Timing
  startTime: {
    type: String,
    required: true,
    validate: {
      validator: function(v) {
        return /^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/.test(v);
      },
      message: 'Start time must be in HH:MM format (24-hour)'
    }
  },
  endTime: {
    type: String,
    required: true,
    validate: {
      validator: function(v) {
        return /^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/.test(v);
      },
      message: 'End time must be in HH:MM format (24-hour)'
    }
  },

  // Grace Period
  gracePeriod: {
    type: Number,
    default: 15,
    min: 0,
    max: 60
  },

  // Break Duration
  breakDuration: {
    type: Number,
    default: 60,
    min: 0
  },
  breakStart: {
    type: String,
    default: null,
    validate: {
      validator: function(v) {
        if (!v) return true;
        return /^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/.test(v);
      },
      message: 'Break start time must be in HH:MM format (24-hour)'
    }
  },
  breakEnd: {
    type: String,
    default: null,
    validate: {
      validator: function(v) {
        if (!v) return true;
        return /^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/.test(v);
      },
      message: 'Break end time must be in HH:MM format (24-hour)'
    }
  },

  // Working Hours
  workingHours: {
    type: Number,
    required: true,
    min: 1,
    max: 24
  },

  // Overtime Rules
  overtimeRules: {
    enabled: {
      type: Boolean,
      default: true
    },
    afterHours: {
      type: Number,
      default: 8,
      min: 1,
      max: 12
    },
    rate: {
      type: Number,
      default: 1.5,
      min: 1,
      max: 3
    },
    maxDailyOvertime: {
      type: Number,
      default: 4,
      min: 0,
      max: 8
    },
    maxWeeklyOvertime: {
      type: Number,
      default: 20,
      min: 0,
      max: 48
    },
    doubleOvertimeAfter: {
      type: Number,
      default: 12,
      min: 8,
      max: 16
    },
    doubleOvertimeRate: {
      type: Number,
      default: 2.0,
      min: 1,
      max: 3
    }
  },

  // Flexibility
  flexibleHours: {
    enabled: {
      type: Boolean,
      default: false
    },
    earliestStartTime: {
      type: String,
      default: null
    },
    latestStartTime: {
      type: String,
      default: null
    },
    coreHoursStart: {
      type: String,
      default: null
    },
    coreHoursEnd: {
      type: String,
      default: null
    }
  },

  // Shift Type
  shiftType: {
    type: String,
    enum: ['regular', 'night', 'rotational', 'flexible', 'on_call'],
    default: 'regular'
  },

  // Weekdays
  workingDays: [{
    type: String,
    enum: ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday']
  }],

  // Rotation (for rotational shifts)
  rotation: {
    enabled: {
      type: Boolean,
      default: false
    },
    pattern: {
      type: String,
      enum: ['weekly', 'bi_weekly', 'monthly', 'custom'],
      default: 'weekly'
    },
    cycleDays: {
      type: Number,
      default: 7
    },
    shifts: [{
      shiftId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Shift'
      },
      duration: {
        type: Number,
        default: 1
      }
    }]
  },

  // Assignments
  assignedEmployees: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Employee'
  }],
  assignedTeams: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Team'
  }],
  assignedDepartments: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Department'
  }],

  // Late Arrival & Early Departure Rules
  attendanceRules: {
    lateArrivalThreshold: {
      type: Number,
      default: 15
    },
    earlyDepartureThreshold: {
      type: Number,
      default: 15
    },
    halfDayThreshold: {
      type: Number,
      default: 180
    },
    absentThreshold: {
      type: Number,
      default: 240
    },
    markHalfDayOnLateArrival: {
      type: Boolean,
      default: false
    },
    markHalfDayOnEarlyDeparture: {
      type: Boolean,
      default: false
    }
  },

  // Holiday Override
  holidayOverride: {
    type: String,
    enum: ['regular', 'double_pay', 'triple_pay', 'off'],
    default: 'regular'
  },

  // Location
  location: {
    type: String,
    default: null
  },
  branch: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Branch',
    default: null
  },

  // Status
  status: {
    type: String,
    enum: ['active', 'inactive', 'archived'],
    default: 'active'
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

// Update the updatedAt timestamp before saving
shiftSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

// Virtual for shift duration display
shiftSchema.virtual('shiftDuration').get(function() {
  const start = this.startTime.split(':');
  const end = this.endTime.split(':');
  const startMinutes = parseInt(start[0]) * 60 + parseInt(start[1]);
  const endMinutes = parseInt(end[0]) * 60 + parseInt(end[1]);
  let duration = endMinutes - startMinutes;
  if (duration < 0) {
    duration += 24 * 60; // Handle overnight shifts
  }
  return duration / 60; // Return in hours
});

// Ensure virtuals are included in JSON
shiftSchema.set('toJSON', { virtuals: true });
shiftSchema.set('toObject', { virtuals: true });

module.exports = mongoose.model('Shift', shiftSchema);