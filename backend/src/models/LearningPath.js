const mongoose = require('mongoose');

const learningPathSchema = new mongoose.Schema({
  // Organization Reference
  organization: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Organization',
    required: true
  },

  // Path Details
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
    required: true
  },

  // Path Type
  pathType: {
    type: String,
    enum: ['career_progression', 'skill_development', 'certification_track', 'leadership_track', 'technical_track', 'other'],
    required: true
  },

  // Target Role/Position
  targetRole: {
    type: String,
    required: true
  },
  targetLevel: {
    type: String,
    enum: ['entry', 'junior', 'mid', 'senior', 'lead', 'manager', 'director', 'executive'],
    required: true
  },

  // Prerequisites
  prerequisites: [{
    type: String
  }],
  requiredSkills: [{
    skill: String,
    level: {
      type: Number,
      min: 1,
      max: 5,
      default: 3
    }
  }],

  // Training Modules/Steps
  modules: [{
    training: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Training',
      required: true
    },
    order: {
      type: Number,
      required: true
    },
    isMandatory: {
      type: Boolean,
      default: true
    },
    estimatedDuration: {
      type: Number,
      default: 0
    },
    estimatedDurationUnit: {
      type: String,
      enum: ['hours', 'days', 'weeks'],
      default: 'hours'
    },
    prerequisites: [{
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Training'
    }]
  }],

  // Duration
  totalDuration: {
    type: Number,
    default: 0
  },
  durationUnit: {
    type: String,
    enum: ['hours', 'days', 'weeks', 'months'],
    default: 'weeks'
  },

  // Skills to be Developed
  skillsToDevelop: [{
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

  // Certifications to Earn
  certificationsToEarn: [{
    certificateName: String,
    issuingOrganization: String,
    isMandatory: {
      type: Boolean,
      default: false
    }
  }],

  // Status
  status: {
    type: String,
    enum: ['draft', 'active', 'archived'],
    default: 'draft'
  },

  // Difficulty Level
  difficultyLevel: {
    type: String,
    enum: ['beginner', 'intermediate', 'advanced'],
    default: 'intermediate'
  },

  // Department/Category
  department: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Department',
    default: null
  },
  category: {
    type: String,
    enum: ['technical', 'non_technical', 'leadership', 'management', 'other'],
    default: 'technical'
  },

  // Enrollment
  enrolledEmployees: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Employee'
  }],
  capacity: {
    type: Number,
    default: null
  },

  // Success Criteria
  successCriteria: [{
    criteria: String,
    measurement: String,
    target: String
  }],

  // Outcome
  outcome: {
    promotedCount: {
      type: Number,
      default: 0
    },
    completedCount: {
      type: Number,
      default: 0
    },
    successRate: {
      type: Number,
      default: 0
    }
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
learningPathSchema.index({ organization: 1, status: 1 });
learningPathSchema.index({ pathType: 1, status: 1 });
learningPathSchema.index({ targetRole: 1, targetLevel: 1 });
learningPathSchema.index({ department: 1, status: 1 });
learningPathSchema.index({ category: 1, status: 1 });

// Update the updatedAt timestamp before saving
learningPathSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  
  // Calculate total duration from modules
  if (this.modules.length > 0) {
    const totalDuration = this.modules.reduce((sum, module) => sum + (module.estimatedDuration || 0), 0);
    this.totalDuration = totalDuration;
  }
  
  // Calculate success rate
  if (this.outcome.completedCount > 0) {
    this.outcome.successRate = (this.outcome.promotedCount / this.outcome.completedCount) * 100;
  }
  
  next();
});

// Virtual for moduleCount
learningPathSchema.virtual('moduleCount').get(function() {
  return this.modules.length;
});

// Virtual for mandatoryModuleCount
learningPathSchema.virtual('mandatoryModuleCount').get(function() {
  return this.modules.filter(m => m.isMandatory).length;
});

// Virtual for isFull
learningPathSchema.virtual('isFull').get(function() {
  if (!this.capacity) return false;
  return this.enrolledEmployees.length >= this.capacity;
});

// Ensure virtuals are included in JSON
learningPathSchema.set('toJSON', { virtuals: true });
learningPathSchema.set('toObject', { virtuals: true });

module.exports = mongoose.model('LearningPath', learningPathSchema);