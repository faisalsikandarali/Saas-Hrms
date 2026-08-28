const mongoose = require('mongoose');

const feedbackSchema = new mongoose.Schema({
  // Employee Reference (the person being reviewed)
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

  // Performance Review Reference
  performanceReview: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'PerformanceReview',
    required: true
  },

  // Feedback Provider (who is giving feedback)
  feedbackProvider: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Employee',
    required: true
  },

  // Relationship Type
  relationship: {
    type: String,
    enum: ['self', 'manager', 'peer', 'subordinate', 'client', 'other'],
    required: true
  },

  // Anonymous Feedback
  isAnonymous: {
    type: Boolean,
    default: false
  },

  // Feedback Period
  feedbackPeriod: {
    startDate: {
      type: Date,
      required: true
    },
    endDate: {
      type: Date,
      required: true
    }
  },

  // Feedback Categories and Ratings
  categories: [{
    category: {
      type: String,
      required: true
    },
    rating: {
      type: Number,
      min: 1,
      max: 5,
      required: true
    },
    comments: {
      type: String,
      default: null
    }
  }],

  // Specific Competencies
  competencies: {
    communication: {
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
    teamwork: {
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
    leadership: {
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
    technicalSkills: {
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
    problemSolving: {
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
    professionalism: {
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
    }
  },

  // Overall Rating
  overallRating: {
    type: Number,
    min: 1,
    max: 5,
    default: null
  },

  // Strengths
  strengths: [{
    type: String
  }],

  // Areas for Improvement
  areasForImprovement: [{
    type: String
  }],

  // General Comments
  generalComments: {
    type: String,
    default: null
  },

  // Status
  status: {
    type: String,
    enum: ['pending', 'submitted', 'reviewed'],
    default: 'pending'
  },

  // Submitted At
  submittedAt: {
    type: Date,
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
feedbackSchema.index({ employee: 1, performanceReview: 1 });
feedbackSchema.index({ organization: 1, performanceReview: 1 });
feedbackSchema.index({ feedbackProvider: 1, status: 1 });
feedbackSchema.index({ relationship: 1, performanceReview: 1 });

// Update the updatedAt timestamp before saving
feedbackSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  
  // Calculate overall rating from competencies
  const competencies = this.competencies;
  const ratings = [];
  
  if (competencies.communication.rating) ratings.push(competencies.communication.rating);
  if (competencies.teamwork.rating) ratings.push(competencies.teamwork.rating);
  if (competencies.leadership.rating) ratings.push(competencies.leadership.rating);
  if (competencies.technicalSkills.rating) ratings.push(competencies.technicalSkills.rating);
  if (competencies.problemSolving.rating) ratings.push(competencies.problemSolving.rating);
  if (competencies.professionalism.rating) ratings.push(competencies.professionalism.rating);
  
  if (ratings.length > 0) {
    this.overallRating = ratings.reduce((sum, r) => sum + r, 0) / ratings.length;
  }
  
  next();
});

// Virtual for performance level
feedbackSchema.virtual('performanceLevel').get(function() {
  if (!this.overallRating) return null;
  if (this.overallRating >= 4.5) return 'Outstanding';
  if (this.overallRating >= 3.5) return 'Exceeds Expectations';
  if (this.overallRating >= 2.5) return 'Meets Expectations';
  if (this.overallRating >= 1.5) return 'Below Expectations';
  return 'Needs Improvement';
});

// Ensure virtuals are included in JSON
feedbackSchema.set('toJSON', { virtuals: true });
feedbackSchema.set('toObject', { virtuals: true });

module.exports = mongoose.model('Feedback', feedbackSchema);