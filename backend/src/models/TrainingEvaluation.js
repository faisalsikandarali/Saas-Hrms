const mongoose = require('mongoose');

const trainingEvaluationSchema = new mongoose.Schema({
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

  // Evaluation Period
  evaluationDate: {
    type: Date,
    required: true
  },

  // Trainer Rating
  trainerRating: {
    knowledge: {
      type: Number,
      min: 1,
      max: 5,
      required: true
    },
    communication: {
      type: Number,
      min: 1,
      max: 5,
      required: true
    },
    engagement: {
      type: Number,
      min: 1,
      max: 5,
      required: true
    },
    timeManagement: {
      type: Number,
      min: 1,
      max: 5,
      required: true
    },
    overall: {
      type: Number,
      min: 1,
      max: 5,
      required: true
    },
    comments: {
      type: String,
      default: null
    }
  },

  // Course Rating
  courseRating: {
    contentQuality: {
      type: Number,
      min: 1,
      max: 5,
      required: true
    },
    relevance: {
      type: Number,
      min: 1,
      max: 5,
      required: true
    },
    structure: {
      type: Number,
      min: 1,
      max: 5,
      required: true
    },
    materials: {
      type: Number,
      min: 1,
      max: 5,
      required: true
    },
    overall: {
      type: Number,
      min: 1,
      max: 5,
      required: true
    },
    comments: {
      type: String,
      default: null
    }
  },

  // Learning Environment
  environmentRating: {
    facilities: {
      type: Number,
      min: 1,
      max: 5,
      default: null
    },
    technology: {
      type: Number,
      min: 1,
      max: 5,
      default: null
    },
    support: {
      type: Number,
      min: 1,
      max: 5,
      default: null
    },
    overall: {
      type: Number,
      min: 1,
      max: 5,
      default: null
    },
    comments: {
      type: String,
      default: null
    }
  },

  // Overall Satisfaction
  overallSatisfaction: {
    type: Number,
    min: 1,
    max: 5,
    required: true
  },
  wouldRecommend: {
    type: Boolean,
    required: true
  },

  // Learning Outcomes
  learningOutcomes: {
    achievedObjectives: {
      type: Boolean,
      required: true
    },
    improvedSkills: {
      type: Boolean,
      required: true
    },
    applicableToWork: {
      type: Boolean,
      required: true
    },
    confidenceIncrease: {
      type: Boolean,
      required: true
    }
  },

  // Suggestions for Improvement
  suggestions: {
    whatWentWell: {
      type: String,
      default: null
    },
    whatCouldBeImproved: {
      type: String,
      default: null
    },
    additionalTopics: {
      type: String,
      default: null
    },
    generalComments: {
      type: String,
      default: null
    }
  },

  // Status
  status: {
    type: String,
    enum: ['draft', 'submitted', 'reviewed'],
    default: 'draft'
  },

  // Submitted At
  submittedAt: {
    type: Date,
    default: null
  },

  // Reviewed By
  reviewedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    default: null
  },
  reviewedAt: {
    type: Date,
    default: null
  },
  reviewComments: {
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
  notes: {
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
trainingEvaluationSchema.index({ training: 1, status: 1 });
trainingEvaluationSchema.index({ enrollment: 1 });
trainingEvaluationSchema.index({ employee: 1, evaluationDate: 1 });
trainingEvaluationSchema.index({ organization: 1, evaluationDate: 1 });
trainingEvaluationSchema.index({ status: 1, evaluationDate: 1 });

// Update the updatedAt timestamp before saving
trainingEvaluationSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

// Virtual for averageTrainerRating
trainingEvaluationSchema.virtual('averageTrainerRating').get(function() {
  const ratings = [
    this.trainerRating.knowledge,
    this.trainerRating.communication,
    this.trainerRating.engagement,
    this.trainerRating.timeManagement
  ];
  return ratings.reduce((sum, r) => sum + r, 0) / ratings.length;
});

// Virtual for averageCourseRating
trainingEvaluationSchema.virtual('averageCourseRating').get(function() {
  const ratings = [
    this.courseRating.contentQuality,
    this.courseRating.relevance,
    this.courseRating.structure,
    this.courseRating.materials
  ];
  return ratings.reduce((sum, r) => sum + r, 0) / ratings.length;
});

// Virtual for overallEffectiveness
trainingEvaluationSchema.virtual('overallEffectiveness').get(function() {
  const ratings = [
    this.trainerRating.overall,
    this.courseRating.overall,
    this.overallSatisfaction
  ];
  return ratings.reduce((sum, r) => sum + r, 0) / ratings.length;
});

// Ensure virtuals are included in JSON
trainingEvaluationSchema.set('toJSON', { virtuals: true });
trainingEvaluationSchema.set('toObject', { virtuals: true });

module.exports = mongoose.model('TrainingEvaluation', trainingEvaluationSchema);