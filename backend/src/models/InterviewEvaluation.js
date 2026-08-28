const mongoose = require('mongoose');

const interviewEvaluationSchema = new mongoose.Schema({
  // Organization Reference
  organization: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Organization',
    required: true
  },

  // Interview Reference
  interview: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Interview',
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

  // Interviewer Reference
  interviewer: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Employee',
    required: true
  },

  // Evaluation Date
  evaluationDate: {
    type: Date,
    required: true,
    default: Date.now
  },

  // Technical Skills Rating
  technicalSkills: {
    rating: {
      type: Number,
      min: 1,
      max: 5,
      required: true
    },
    comments: {
      type: String,
      default: null
    },
    strengthAreas: [{
      type: String
    }],
    improvementAreas: [{
      type: String
    }]
  },

  // Communication Rating
  communication: {
    rating: {
      type: Number,
      min: 1,
      max: 5,
      required: true
    },
    comments: {
      type: String,
      default: null
    },
    strengthAreas: [{
      type: String
    }],
    improvementAreas: [{
      type: String
    }]
  },

  // Problem Solving Rating
  problemSolving: {
    rating: {
      type: Number,
      min: 1,
      max: 5,
      required: true
    },
    comments: {
      type: String,
      default: null
    },
    strengthAreas: [{
      type: String
    }],
    improvementAreas: [{
      type: String
    }]
  },

  // Experience Rating
  experience: {
    rating: {
      type: Number,
      min: 1,
      max: 5,
      required: true
    },
    comments: {
      type: String,
      default: null
    },
    relevantExperience: {
      type: Boolean,
      default: false
    },
    yearsMatch: {
      type: Boolean,
      default: false
    }
  },

  // Culture Fit Rating
  cultureFit: {
    rating: {
      type: Number,
      min: 1,
      max: 5,
      required: true
    },
    comments: {
      type: String,
      default: null
    },
    alignmentWithValues: {
      type: Boolean,
      default: false
    },
    teamFit: {
      type: Boolean,
      default: false
    }
  },

  // Leadership Potential (if applicable)
  leadershipPotential: {
    rating: {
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

  // Overall Rating
  overallRating: {
    type: Number,
    min: 1,
    max: 5,
    required: true
  },
  overallComments: {
    type: String,
    default: null
  },

  // Recommendation
  recommendation: {
    type: String,
    enum: ['hire', 'strong_hire', 'maybe', 'reject', 'strong_reject'],
    required: true
  },
  recommendationReason: {
    type: String,
    required: true
  },

  // Next Steps
  nextSteps: {
    type: String,
    default: null
  },
  suggestedNextRound: {
    type: Boolean,
    default: false
  },

  // Salary Considerations
  salaryExpectation: {
    expected: {
      type: Number,
      default: null
    },
    acceptable: {
      type: Boolean,
      default: null
    },
    comments: {
      type: String,
      default: null
    }
  },

  // Additional Skills Assessed
  additionalSkills: [{
    skill: String,
    rating: {
      type: Number,
      min: 1,
      max: 5
    },
    comments: String
  }],

  // Questions Asked
  questionsAsked: [{
    question: String,
    response: String,
    rating: {
      type: Number,
      min: 1,
      max: 5
    },
    notes: String
  }],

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
interviewEvaluationSchema.index({ organization: 1, status: 1 });
interviewEvaluationSchema.index({ interview: 1, interviewer: 1 });
interviewEvaluationSchema.index({ application: 1 });
interviewEvaluationSchema.index({ candidate: 1, evaluationDate: 1 });
interviewEvaluationSchema.index({ interviewer: 1, evaluationDate: 1 });

// Update the updatedAt timestamp before saving
interviewEvaluationSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

// Virtual for averageRating
interviewEvaluationSchema.virtual('averageRating').get(function() {
  const ratings = [
    this.technicalSkills.rating,
    this.communication.rating,
    this.problemSolving.rating,
    this.experience.rating,
    this.cultureFit.rating
  ];
  return ratings.reduce((sum, r) => sum + r, 0) / ratings.length;
});

// Virtual for isPositiveRecommendation
interviewEvaluationSchema.virtual('isPositiveRecommendation').get(function() {
  return this.recommendation === 'hire' || this.recommendation === 'strong_hire';
});

// Ensure virtuals are included in JSON
interviewEvaluationSchema.set('toJSON', { virtuals: true });
interviewEvaluationSchema.set('toObject', { virtuals: true });

module.exports = mongoose.model('InterviewEvaluation', interviewEvaluationSchema);