const mongoose = require('mongoose');

const interviewSchema = new mongoose.Schema({
  // Organization Reference
  organization: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Organization',
    required: true
  },

  // Application Reference
  application: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Application',
    required: true
  },

  // Candidate Reference
  candidate: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Candidate',
    required: true
  },

  // Job Opening Reference
  jobOpening: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'JobOpening',
    required: true
  },

  // Interview Details
  interviewType: {
    type: String,
    enum: ['phone', 'video', 'in_person', 'panel', 'technical', 'hr', 'manager', 'group', 'other'],
    required: true
  },
  interviewRound: {
    type: Number,
    required: true
  },
  roundName: {
    type: String,
    default: null
  },

  // Schedule
  scheduledDate: {
    type: Date,
    required: true
  },
  scheduledStartTime: {
    type: Date,
    required: true
  },
  scheduledEndTime: {
    type: Date,
    required: true
  },
  duration: {
    type: Number,
    required: true
  },
  durationUnit: {
    type: String,
    enum: ['minutes', 'hours'],
    default: 'minutes'
  },

  // Interviewers
  interviewers: [{
    interviewer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Employee',
      required: true
    },
    role: {
      type: String,
      enum: ['primary', 'secondary', 'observer', 'technical', 'hr', 'manager'],
      default: 'primary'
    }
  }],
  primaryInterviewer: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Employee',
    required: true
  },

  // Location
  location: {
    type: {
      type: String,
      enum: ['on_site', 'online', 'phone'],
      required: true
    },
    address: {
      type: String,
      default: null
    },
    room: {
      type: String,
      default: null
    },
    building: {
      type: String,
      default: null
    },
    onlinePlatform: {
      type: String,
      enum: ['zoom', 'teams', 'google_meet', 'skype', 'other'],
      default: null
    },
    meetingLink: {
      type: String,
      default: null
    },
    meetingId: {
      type: String,
      default: null
    },
    meetingPassword: {
      type: String,
      default: null
    },
    phoneNumber: {
      type: String,
      default: null
    }
  },

  // Status
  status: {
    type: String,
    enum: ['scheduled', 'confirmed', 'in_progress', 'completed', 'cancelled', 'rescheduled', 'no_show'],
    required: true,
    default: 'scheduled'
  },

  // Actual Timing
  actualStartTime: {
    type: Date,
    default: null
  },
  actualEndTime: {
    type: Date,
    default: null
  },

  // Interview Questions
  questions: [{
    question: String,
    category: {
      type: String,
      enum: ['technical', 'behavioral', 'situational', 'cultural_fit', 'other']
    },
    askedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Employee'
    }
  }],

  // Candidate Preparation Notes
  preparationNotes: {
    type: String,
    default: null
  },
  materialsToReview: [{
    type: String
  }],

  // Rescheduling
  rescheduledFrom: {
    type: Date,
    default: null
  },
  rescheduledTo: {
    type: Date,
    default: null
  },
  rescheduledBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    default: null
  },
  reschedulingReason: {
    type: String,
    default: null
  },

  // Cancellation
  cancelledBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    default: null
  },
  cancelledAt: {
    type: Date,
    default: null
  },
  cancellationReason: {
    type: String,
    default: null
  },

  // Notes
  notes: {
    type: String,
    default: null
  },
  internalNotes: {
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
interviewSchema.index({ organization: 1, status: 1 });
interviewSchema.index({ application: 1, interviewRound: 1 });
interviewSchema.index({ candidate: 1, status: 1 });
interviewSchema.index({ scheduledDate: 1, status: 1 });
interviewSchema.index({ 'interviewers.interviewer': 1, scheduledDate: 1 });

// Update the updatedAt timestamp before saving
interviewSchema.pre('save', function(next) {
  this.updatedAt = Date.now();

  // Calculate duration if not provided
  if (this.scheduledStartTime && this.scheduledEndTime && !this.duration) {
    const diffTime = this.scheduledEndTime - this.scheduledStartTime;
    this.duration = Math.floor(diffTime / (1000 * 60)); // Convert to minutes
  }

  next();
});

// Virtual for isUpcoming
interviewSchema.virtual('isUpcoming').get(function() {
  return new Date() < this.scheduledStartTime && this.status === 'scheduled';
});

// Virtual for isPast
interviewSchema.virtual('isPast').get(function() {
  return new Date() > this.scheduledEndTime;
});

// Virtual for interviewerCount
interviewSchema.virtual('interviewerCount').get(function() {
  return this.interviewers.length;
});

// Ensure virtuals are included in JSON
interviewSchema.set('toJSON', { virtuals: true });
interviewSchema.set('toObject', { virtuals: true });

module.exports = mongoose.model('Interview', interviewSchema);
