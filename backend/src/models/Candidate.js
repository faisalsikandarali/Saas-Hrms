const mongoose = require('mongoose');

const candidateSchema = new mongoose.Schema({
  // Organization Reference
  organization: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Organization',
    required: true
  },

  // Personal Information
  firstName: {
    type: String,
    required: true,
    trim: true
  },
  lastName: {
    type: String,
    required: true,
    trim: true
  },
  fullName: {
    type: String,
    required: true
  },
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true
  },
  phone: {
    type: String,
    required: true,
    trim: true
  },
  alternatePhone: {
    type: String,
    default: null
  },
  address: {
    street: String,
    city: String,
    state: String,
    country: String,
    postalCode: String
  },
  dateOfBirth: {
    type: Date,
    default: null
  },
  gender: {
    type: String,
    enum: ['male', 'female', 'other', 'prefer_not_to_say'],
    default: 'prefer_not_to_say'
  },

  // Professional Summary
  summary: {
    type: String,
    default: null
  },

  // Skills
  skills: [{
    skill: String,
    level: {
      type: String,
      enum: ['beginner', 'intermediate', 'advanced', 'expert'],
      default: 'intermediate'
    },
    yearsOfExperience: {
      type: Number,
      default: 0
    },
    lastUsed: {
      type: Date,
      default: null
    }
  }],

  // Qualifications
  qualifications: [{
    degree: String,
    field: String,
    institution: String,
    startDate: Date,
    endDate: Date,
    grade: String,
    isHighest: {
      type: Boolean,
      default: false
    }
  }],

  // Experience
  experience: [{
    company: String,
    position: String,
    startDate: Date,
    endDate: Date,
    isCurrent: {
      type: Boolean,
      default: false
    },
    description: String,
    location: String
  }],

  // Certifications
  certifications: [{
    name: String,
    issuingOrganization: String,
    issueDate: Date,
    expiryDate: Date,
    credentialId: String
  }],

  // Languages
  languages: [{
    language: String,
    proficiency: {
      type: String,
      enum: ['basic', 'conversational', 'professional', 'fluent', 'native']
    }
  }],

  // Documents
  resume: {
    type: String,
    default: null
  },
  resumeUrl: {
    type: String,
    default: null
  },
  coverLetter: {
    type: String,
    default: null
  },
  portfolio: {
    type: String,
    default: null
  },
  otherDocuments: [{
    name: String,
    type: String,
    url: String
  }],

  // Social Links
  linkedIn: {
    type: String,
    default: null
  },
  github: {
    type: String,
    default: null
  },
  portfolioWebsite: {
    type: String,
    default: null
  },

  // Expected Salary
  expectedSalary: {
    minimum: {
      type: Number,
      default: null
    },
    maximum: {
      type: Number,
      default: null
    },
    currency: {
      type: String,
      default: 'USD'
    },
    period: {
      type: String,
      enum: ['hourly', 'monthly', 'yearly'],
      default: 'yearly'
    },
    isNegotiable: {
      type: Boolean,
      default: true
    }
  },

  // Availability
  availableFromDate: {
    type: Date,
    default: null
  },
  noticePeriod: {
    type: Number,
    default: 30
  },
  noticePeriodUnit: {
    type: String,
    enum: ['days', 'weeks', 'months'],
    default: 'days'
  },

  // Work Preferences
  preferredEmploymentType: {
    type: String,
    enum: ['full_time', 'part_time', 'contract', 'intern', 'temporary', 'any'],
    default: 'any'
  },
  preferredWorkLocation: {
    type: String,
    enum: ['on_site', 'remote', 'hybrid', 'any'],
    default: 'any'
  },
  preferredLocations: [{
    type: String
  }],

  // Source (How they found the job)
  source: {
    type: String,
    enum: ['linkedin', 'indeed', 'glassdoor', 'company_website', 'referral', 'university', 'job_fair', 'social_media', 'recruiter', 'other'],
    required: true
  },
  sourceDetails: {
    type: String,
    default: null
  },
  referredBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Employee',
    default: null
  },

  // Status
  status: {
    type: String,
    enum: ['active', 'inactive', 'hired', 'blacklisted'],
    default: 'active'
  },

  // Application History
  applicationHistory: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Application'
  }],

  // Hired Employee Reference (if hired)
  hiredEmployee: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Employee',
    default: null
  },
  hiredDate: {
    type: Date,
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

  // Tags
  tags: [{
    type: String
  }],

  // Rating (HR internal rating)
  rating: {
    type: Number,
    min: 1,
    max: 5,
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
candidateSchema.index({ organization: 1, status: 1 });
candidateSchema.index({ email: 1 }, { unique: true });
candidateSchema.index({ source: 1, status: 1 });
candidateSchema.index({ status: 1, createdAt: 1 });
candidateSchema.index({ 'skills.skill': 1 });

// Update the updatedAt timestamp before saving
candidateSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  
  // Auto-generate full name
  this.fullName = `${this.firstName} ${this.lastName}`;
  
  next();
});

// Virtual for totalExperience
candidateSchema.virtual('totalExperience').get(function() {
  let totalYears = 0;
  this.experience.forEach(exp => {
    const start = new Date(exp.startDate);
    const end = exp.isCurrent ? new Date() : new Date(exp.endDate);
    const diffTime = end - start;
    const diffYears = diffTime / (1000 * 60 * 60 * 24 * 365);
    totalYears += diffYears;
  });
  return Math.round(totalYears * 10) / 10;
});

// Virtual for applicationCount
candidateSchema.virtual('applicationCount').get(function() {
  return this.applicationHistory.length;
});

// Ensure virtuals are included in JSON
candidateSchema.set('toJSON', { virtuals: true });
candidateSchema.set('toObject', { virtuals: true });

module.exports = mongoose.model('Candidate', candidateSchema);