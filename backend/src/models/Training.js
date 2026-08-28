const mongoose = require('mongoose');

const trainingSchema = new mongoose.Schema({
  // Organization Reference
  organization: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Organization',
    required: true
  },

  // Training Details
  title: {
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
    required: true
  },

  // Category
  category: {
    type: String,
    enum: ['technical', 'soft_skills', 'leadership', 'compliance', 'safety', 'industry_specific', 'other'],
    required: true
  },

  // Trainer Information
  trainer: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Employee',
    default: null
  },
  externalTrainer: {
    name: {
      type: String,
      default: null
    },
    organization: {
      type: String,
      default: null
    },
    contact: {
      type: String,
      default: null
    }
  },

  // Training Type
  trainingType: {
    type: String,
    enum: ['on_site', 'online', 'workshop', 'seminar', 'certification', 'internal', 'external'],
    required: true
  },

  // Schedule
  startDate: {
    type: Date,
    required: true
  },
  endDate: {
    type: Date,
    required: true
  },
  duration: {
    type: Number,
    required: true
  },
  durationUnit: {
    type: String,
    enum: ['hours', 'days', 'weeks'],
    default: 'hours'
  },

  // Location
  location: {
    type: {
      type: String,
      enum: ['physical', 'online', 'hybrid'],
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
    platform: {
      type: String,
      default: null
    },
    meetingLink: {
      type: String,
      default: null
    },
    meetingId: {
      type: String,
      default: null
    }
  },

  // Capacity
  capacity: {
    type: Number,
    required: true,
    min: 1
  },
  enrolledCount: {
    type: Number,
    default: 0
  },
  waitlistCount: {
    type: Number,
    default: 0
  },

  // Cost
  cost: {
    type: Number,
    default: 0
  },
  currency: {
    type: String,
    default: 'USD'
  },
  costPerEmployee: {
    type: Boolean,
    default: false
  },

  // Prerequisites
  prerequisites: [{
    type: String
  }],

  // Learning Objectives
  learningObjectives: [{
    type: String,
    required: true
  }],

  // Materials/Resources
  materials: [{
    title: String,
    type: {
      type: String,
      enum: ['document', 'video', 'link', 'presentation', 'other']
    },
    url: String,
    uploadedAt: {
      type: Date,
      default: Date.now
    }
  }],

  // Skills Addressed (for Performance integration)
  skillsAddressed: [{
    skill: String,
    category: String,
    currentLevel: {
      type: Number,
      min: 1,
      max: 5,
      default: 1
    },
    targetLevel: {
      type: Number,
      min: 1,
      max: 5,
      default: 5
    }
  }],

  // Link to Learning Path
  learningPath: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'LearningPath',
    default: null
  },
  orderInPath: {
    type: Number,
    default: null
  },

  // Status
  status: {
    type: String,
    enum: ['draft', 'published', 'in_progress', 'completed', 'cancelled'],
    default: 'draft'
  },

  // Certification (if applicable)
  certificationOffered: {
    type: Boolean,
    default: false
  },
  certificationDetails: {
    certificateName: String,
    issuingOrganization: String,
    validity: {
      type: Number,
      default: null
    },
    validityUnit: {
      type: String,
      enum: ['days', 'months', 'years'],
      default: 'years'
    }
  },

  // Evaluation Required
  evaluationRequired: {
    type: Boolean,
    default: true
  },
  evaluationType: {
    type: String,
    enum: ['quiz', 'project', 'presentation', 'peer_review', 'other'],
    default: 'quiz'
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

  // Target Audience
  targetAudience: [{
    type: String
  }],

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
trainingSchema.index({ organization: 1, status: 1 });
trainingSchema.index({ category: 1, status: 1 });
trainingSchema.index({ trainingType: 1, startDate: 1 });
trainingSchema.index({ startDate: 1, endDate: 1 });
trainingSchema.index({ learningPath: 1, orderInPath: 1 });

// Update the updatedAt timestamp before saving
trainingSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

// Virtual for days remaining
trainingSchema.virtual('daysRemaining').get(function() {
  const today = new Date();
  const start = new Date(this.startDate);
  const diffTime = start - today;
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
});

// Virtual for isFull
trainingSchema.virtual('isFull').get(function() {
  return this.enrolledCount >= this.capacity;
});

// Virtual for availableSlots
trainingSchema.virtual('availableSlots').get(function() {
  return Math.max(0, this.capacity - this.enrolledCount);
});

// Ensure virtuals are included in JSON
trainingSchema.set('toJSON', { virtuals: true });
trainingSchema.set('toObject', { virtuals: true });

module.exports = mongoose.model('Training', trainingSchema);