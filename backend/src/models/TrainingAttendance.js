const mongoose = require('mongoose');

const trainingAttendanceSchema = new mongoose.Schema({
  // Training Reference
  training: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Training',
    required: true
  },

  // Enrollment Reference
  enrollment: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Enrollment',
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

  // Session Details
  sessionNumber: {
    type: Number,
    required: true
  },
  sessionDate: {
    type: Date,
    required: true
  },
  sessionStartTime: {
    type: Date,
    required: true
  },
  sessionEndTime: {
    type: Date,
    required: true
  },
  sessionTopic: {
    type: String,
    default: null
  },

  // Attendance Status
  status: {
    type: String,
    enum: ['present', 'absent', 'late', 'excused', 'no_show'],
    required: true,
    default: 'absent'
  },

  // Check-in/Check-out Times
  checkInTime: {
    type: Date,
    default: null
  },
  checkOutTime: {
    type: Date,
    default: null
  },

  // Late Information
  isLate: {
    type: Boolean,
    default: false
  },
  lateMinutes: {
    type: Number,
    default: 0
  },
  lateReason: {
    type: String,
    default: null
  },

  // Duration
  duration: {
    type: Number,
    default: 0
  },
  durationUnit: {
    type: String,
    enum: ['minutes', 'hours'],
    default: 'minutes'
  },

  // Location
  location: {
    type: String,
    default: null
  },
  onlinePlatform: {
    type: String,
    default: null
  },

  // Instructor
  instructor: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Employee',
    default: null
  },

  // Notes
  notes: {
    type: String,
    default: null
  },

  // Marked By
  markedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  markedAt: {
    type: Date,
    default: Date.now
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

  // Additional Notes
  additionalNotes: {
    type: String,
    default: null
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
trainingAttendanceSchema.index({ training: 1, sessionDate: 1 });
trainingAttendanceSchema.index({ enrollment: 1, sessionNumber: 1 });
trainingAttendanceSchema.index({ employee: 1, sessionDate: 1 });
trainingAttendanceSchema.index({ organization: 1, sessionDate: 1 });
trainingAttendanceSchema.index({ status: 1, sessionDate: 1 });

// Update the updatedAt timestamp before saving
trainingAttendanceSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  
  // Calculate duration if check-in and check-out times are present
  if (this.checkInTime && this.checkOutTime) {
    const diffTime = this.checkOutTime - this.checkInTime;
    this.duration = Math.floor(diffTime / (1000 * 60)); // Convert to minutes
  }
  
  // Check if late (assuming 15 minutes grace period)
  if (this.checkInTime && this.sessionStartTime) {
    const diffTime = this.checkInTime - this.sessionStartTime;
    const diffMinutes = Math.floor(diffTime / (1000 * 60));
    if (diffMinutes > 15) {
      this.isLate = true;
      this.lateMinutes = diffMinutes;
      this.status = 'late';
    }
  }
  
  next();
});

// Virtual for attendedDuration
trainingAttendanceSchema.virtual('attendedDuration').get(function() {
  return this.duration;
});

// Ensure virtuals are included in JSON
trainingAttendanceSchema.set('toJSON', { virtuals: true });
trainingAttendanceSchema.set('toObject', { virtuals: true });

module.exports = mongoose.model('TrainingAttendance', trainingAttendanceSchema);