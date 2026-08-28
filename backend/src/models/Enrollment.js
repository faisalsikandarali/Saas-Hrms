const mongoose = require('mongoose');

const enrollmentSchema = new mongoose.Schema({
  // Employee Reference
  employee: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Employee',
    required: true
  },

  // Training Reference
  training: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Training',
    required: true
  },

  // Organization Reference
  organization: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Organization',
    required: true
  },

  // Enrollment Details
  enrolledBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  enrollmentDate: {
    type: Date,
    default: Date.now
  },

  // Status
  status: {
    type: String,
    enum: ['enrolled', 'in_progress', 'completed', 'dropped', 'waitlisted', 'cancelled'],
    default: 'enrolled'
  },

  // Completion Details
  completionDate: {
    type: Date,
    default: null
  },
  completionPercentage: {
    type: Number,
    default: 0,
    min: 0,
    max: 100
  },

  // Progress Tracking
  progress: {
    modulesCompleted: {
      type: Number,
      default: 0
    },
    totalModules: {
      type: Number,
      default: 0
    },
    timeSpent: {
      type: Number,
      default: 0
    },
    lastAccessed: {
      type: Date,
      default: null
    }
  },

  // Skill Assessment Results (linked to Performance)
  skillAssessment: {
    beforeTraining: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'SkillAssessment',
      default: null
    },
    afterTraining: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'SkillAssessment',
      default: null
    },
    improvement: {
      type: Number,
      default: 0
    }
  },

  // Certification (if training offers certification)
  certification: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Certification',
    default: null
  },
  certificationIssued: {
    type: Boolean,
    default: false
  },
  certificationIssuedDate: {
    type: Date,
    default: null
  },

  // Evaluation Results
  evaluation: {
    score: {
      type: Number,
      default: null
    },
    maxScore: {
      type: Number,
      default: 100
    },
    passed: {
      type: Boolean,
      default: false
    },
    completedAt: {
      type: Date,
      default: null
    }
  },

  // Feedback
  feedback: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'TrainingEvaluation',
    default: null
  },
  feedbackProvided: {
    type: Boolean,
    default: false
  },

  // Attendance Summary
  attendanceSummary: {
    totalSessions: {
      type: Number,
      default: 0
    },
    attendedSessions: {
      type: Number,
      default: 0
    },
    attendancePercentage: {
      type: Number,
      default: 0
    }
  },

  // Notes
  notes: {
    type: String,
    default: null
  },

  // Cancellation Details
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
enrollmentSchema.index({ employee: 1, status: 1 });
enrollmentSchema.index({ training: 1, status: 1 });
enrollmentSchema.index({ organization: 1, status: 1 });
enrollmentSchema.index({ status: 1, enrollmentDate: 1 });

// Update the updatedAt timestamp before saving
enrollmentSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  
  // Calculate completion percentage
  if (this.progress.totalModules > 0) {
    this.completionPercentage = (this.progress.modulesCompleted / this.progress.totalModules) * 100;
  }
  
  // Calculate attendance percentage
  if (this.attendanceSummary.totalSessions > 0) {
    this.attendanceSummary.attendancePercentage = (this.attendanceSummary.attendedSessions / this.attendanceSummary.totalSessions) * 100;
  }
  
  // Auto-update status based on completion
  if (this.completionPercentage === 100 && this.status !== 'completed') {
    this.status = 'completed';
    this.completionDate = new Date();
  } else if (this.completionPercentage > 0 && this.status === 'enrolled') {
    this.status = 'in_progress';
  }
  
  next();
});

// Virtual for hasPassed
enrollmentSchema.virtual('hasPassed').get(function() {
  return this.evaluation.passed;
});

// Ensure virtuals are included in JSON
enrollmentSchema.set('toJSON', { virtuals: true });
enrollmentSchema.set('toObject', { virtuals: true });

module.exports = mongoose.model('Enrollment', enrollmentSchema);