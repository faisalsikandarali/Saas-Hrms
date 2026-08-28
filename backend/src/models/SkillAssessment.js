const mongoose = require('mongoose');

const skillAssessmentSchema = new mongoose.Schema({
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

  // Assessment Type
  assessmentType: {
    type: String,
    enum: ['pre_training', 'post_training', 'performance_review', 'self_assessment', 'other'],
    required: true
  },

  // Training Reference (if assessment is for training)
  training: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Training',
    default: null
  },

  // Enrollment Reference (if assessment is for training)
  enrollment: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Enrollment',
    default: null
  },

  // Performance Review Reference (if assessment is for performance review)
  performanceReview: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'PerformanceReview',
    default: null
  },

  // Assessment Period
  assessmentDate: {
    type: Date,
    required: true
  },
  assessedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Employee',
    default: null
  },

  // Skills Assessment
  skills: [{
    skill: {
      type: String,
      required: true
    },
    category: {
      type: String,
      enum: ['technical', 'soft_skills', 'leadership', 'industry_specific', 'other'],
      required: true
    },
    currentLevel: {
      type: Number,
      min: 1,
      max: 5,
      required: true
    },
    targetLevel: {
      type: Number,
      min: 1,
      max: 5,
      default: 5
    },
    gap: {
      type: Number,
      default: 0
    },
    importance: {
      type: String,
      enum: ['low', 'medium', 'high', 'critical'],
      default: 'medium'
    },
    notes: {
      type: String,
      default: null
    }
  }],

  // Overall Assessment
  overallScore: {
    type: Number,
    default: 0,
    min: 0,
    max: 5
  },
  overallRating: {
    type: String,
    enum: ['beginner', 'intermediate', 'advanced', 'expert', 'master'],
    default: 'beginner'
  },

  // Recommendations
  trainingRecommendations: [{
    skill: String,
    recommendedTraining: String,
    priority: {
      type: String,
      enum: ['low', 'medium', 'high'],
      default: 'medium'
    }
  }],

  // Comparison with Previous Assessment
  comparison: {
    previousAssessment: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'SkillAssessment',
      default: null
    },
    improvement: {
      type: Number,
      default: 0
    },
    declined: {
      type: Boolean,
      default: false
    }
  },

  // Comments
  assessorComments: {
    type: String,
    default: null
  },
  employeeComments: {
    type: String,
    default: null
  },

  // Status
  status: {
    type: String,
    enum: ['draft', 'completed', 'archived'],
    default: 'draft'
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
skillAssessmentSchema.index({ employee: 1, assessmentDate: 1 });
skillAssessmentSchema.index({ organization: 1, assessmentDate: 1 });
skillAssessmentSchema.index({ training: 1, assessmentType: 1 });
skillAssessmentSchema.index({ performanceReview: 1 });
skillAssessmentSchema.index({ assessmentType: 1, status: 1 });

// Update the updatedAt timestamp before saving
skillAssessmentSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  
  // Calculate skill gaps
  this.skills.forEach(skill => {
    skill.gap = skill.targetLevel - skill.currentLevel;
  });
  
  // Calculate overall score
  if (this.skills.length > 0) {
    const totalLevel = this.skills.reduce((sum, skill) => sum + skill.currentLevel, 0);
    this.overallScore = totalLevel / this.skills.length;
  }
  
  // Determine overall rating
  if (this.overallScore >= 4.5) this.overallRating = 'master';
  else if (this.overallScore >= 3.5) this.overallRating = 'expert';
  else if (this.overallScore >= 2.5) this.overallRating = 'advanced';
  else if (this.overallScore >= 1.5) this.overallRating = 'intermediate';
  else this.overallRating = 'beginner';
  
  next();
});

// Virtual for skillsWithGap
skillAssessmentSchema.virtual('skillsWithGap').get(function() {
  return this.skills.filter(skill => skill.gap > 0);
});

// Virtual for criticalSkills
skillAssessmentSchema.virtual('criticalSkills').get(function() {
  return this.skills.filter(skill => skill.importance === 'critical');
});

// Ensure virtuals are included in JSON
skillAssessmentSchema.set('toJSON', { virtuals: true });
skillAssessmentSchema.set('toObject', { virtuals: true });

module.exports = mongoose.model('SkillAssessment', skillAssessmentSchema);