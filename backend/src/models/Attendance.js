const mongoose = require('mongoose');

const attendanceSchema = new mongoose.Schema({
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

  // Date
  date: {
    type: Date,
    required: true
  },

  // Shift Reference
  shift: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Shift',
    default: null
  },

  // Check-in/out Times
  checkIn: {
    time: {
      type: Date,
      required: true
    },
    location: {
      type: {
        type: String,
        enum: ['point', 'polygon']
      },
      coordinates: [Number],
      address: String,
      accuracy: Number
    },
    device: {
      type: String,
      default: null
    },
    ip: {
      type: String,
      default: null
    },
    method: {
      type: String,
      enum: ['manual', 'biometric', 'geofence', 'rfid', 'face_recognition'],
      default: 'manual'
    },
    notes: {
      type: String,
      default: null
    }
  },

  checkOut: {
    time: {
      type: Date,
      default: null
    },
    location: {
      type: {
        type: String,
        enum: ['point', 'polygon']
      },
      coordinates: [Number],
      address: String,
      accuracy: Number
    },
    device: {
      type: String,
      default: null
    },
    ip: {
      type: String,
      default: null
    },
    method: {
      type: String,
      enum: ['manual', 'biometric', 'geofence', 'rfid', 'face_recognition'],
      default: 'manual'
    },
    notes: {
      type: String,
      default: null
    }
  },

  // Break Times
  breaks: [{
    id: {
      type: String,
      default: () => new mongoose.Types.ObjectId().toString()
    },
    startTime: {
      type: Date,
      required: true
    },
    endTime: {
      type: Date,
      default: null
    },
    duration: {
      type: Number,
      default: 0
    },
    type: {
      type: String,
      enum: ['lunch', 'tea', 'prayer', 'other'],
      default: 'other'
    },
    notes: {
      type: String,
      default: null
    }
  }],

  // Working Hours Calculation
  workingHours: {
    scheduled: {
      type: Number,
      required: true
    },
    actual: {
      type: Number,
      default: 0
    },
    net: {
      type: Number,
      default: 0
    }
  },

  // Late/Early Calculation
  lateArrival: {
    isLate: {
      type: Boolean,
      default: false
    },
    minutes: {
      type: Number,
      default: 0
    },
    threshold: {
      type: Number,
      default: 15
    }
  },

  earlyDeparture: {
    isEarly: {
      type: Boolean,
      default: false
    },
    minutes: {
      type: Number,
      default: 0
    },
    threshold: {
      type: Number,
      default: 15
    }
  },

  // Overtime Calculation
  overtime: {
    totalMinutes: {
      type: Number,
      default: 0
    },
    regular: {
      minutes: {
        type: Number,
        default: 0
      },
      rate: {
        type: Number,
        default: 1.5
      }
    },
    double: {
      minutes: {
        type: Number,
        default: 0
      },
      rate: {
        type: Number,
        default: 2.0
      }
    }
  },

  // Attendance Status
  status: {
    type: String,
    enum: ['present', 'absent', 'half_day', 'late', 'early_leave', 'on_leave', 'holiday', 'weekend'],
    default: 'present'
  },

  // Attendance Correction
  corrections: [{
    id: {
      type: String,
      default: () => new mongoose.Types.ObjectId().toString()
    },
    requestedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Employee',
      required: true
    },
    requestedAt: {
      type: Date,
      default: Date.now
    },
    type: {
      type: String,
      enum: ['check_in', 'check_out', 'break', 'status'],
      required: true
    },
    originalValue: mongoose.Schema.Types.Mixed,
    newValue: mongoose.Schema.Types.Mixed,
    reason: {
      type: String,
      required: true
    },
    approvedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Employee',
      default: null
    },
    approvedAt: {
      type: Date,
      default: null
    },
    status: {
      type: String,
      enum: ['pending', 'approved', 'rejected'],
      default: 'pending'
    },
    rejectionReason: {
      type: String,
      default: null
    }
  }],

  // Notes/Comments
  notes: {
    type: String,
    default: null
  },

  // Manager/Supervisor Notes
  supervisorNotes: {
    type: String,
    default: null
  },

  // Leave Application Reference (if on leave)
  leaveApplication: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Leave',
    default: null
  },

  // Holiday Reference (if holiday)
  holiday: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Holiday',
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
attendanceSchema.index({ employee: 1, date: 1 }, { unique: true });
attendanceSchema.index({ organization: 1, date: 1 });
attendanceSchema.index({ status: 1, date: 1 });
attendanceSchema.index({ shift: 1, date: 1 });

// Update the updatedAt timestamp before saving
attendanceSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

// Virtual for total break duration
attendanceSchema.virtual('totalBreakDuration').get(function() {
  return this.breaks.reduce((total, break_) => {
    return total + (break_.duration || 0);
  }, 0);
});

// Virtual for check-in formatted time
attendanceSchema.virtual('checkInFormatted').get(function() {
  if (!this.checkIn.time) return null;
  return this.checkIn.time.toLocaleTimeString('en-US', { 
    hour: '2-digit', 
    minute: '2-digit',
    hour12: true 
  });
});

// Virtual for check-out formatted time
attendanceSchema.virtual('checkOutFormatted').get(function() {
  if (!this.checkOut.time) return null;
  return this.checkOut.time.toLocaleTimeString('en-US', { 
    hour: '2-digit', 
    minute: '2-digit',
    hour12: true 
  });
});

// Ensure virtuals are included in JSON
attendanceSchema.set('toJSON', { virtuals: true });
attendanceSchema.set('toObject', { virtuals: true });

module.exports = mongoose.model('Attendance', attendanceSchema);