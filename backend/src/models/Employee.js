const mongoose = require('mongoose');

const employeeSchema = new mongoose.Schema({
  // A. Basic Information
  employeeId: {
    type: String,
    required: true,
    unique: true,
    uppercase: true,
    trim: true
  },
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
  profilePhoto: {
    type: String,
    default: null
  },
  gender: {
    type: String,
    enum: ['male', 'female', 'other', 'prefer_not_to_say'],
    required: true
  },
  dateOfBirth: {
    type: Date,
    required: true
  },

  // B. Contact Information
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true
  },
  phone: {
    type: String,
    required: true
  },
  address: {
    street: {
      type: String,
      required: true
    },
    city: {
      type: String,
      required: true
    },
    state: {
      type: String,
      required: true
    },
    country: {
      type: String,
      required: true
    },
    zipCode: {
      type: String,
      required: true
    }
  },
  emergencyContact: {
    name: {
      type: String,
      required: true
    },
    relationship: {
      type: String,
      required: true
    },
    phone: {
      type: String,
      required: true
    },
    email: {
      type: String,
      default: null
    }
  },

  // C. Employment Information
  organization: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Organization',
    required: true
  },
  branch: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Branch',
    required: true
  },
  department: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Department',
    required: true
  },
  team: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Team',
    default: null
  },
  designation: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Designation',
    default: null
  },
  joiningDate: {
    type: Date,
    required: true
  },
  employmentType: {
    type: String,
    enum: ['full_time', 'part_time', 'contract', 'intern', 'temporary'],
    required: true
  },
  employmentStatus: {
    type: String,
    enum: ['active', 'inactive', 'on_leave', 'terminated', 'resigned'],
    default: 'active'
  },
  probationPeriod: {
    startDate: {
      type: Date,
      default: null
    },
    endDate: {
      type: Date,
      default: null
    },
    completed: {
      type: Boolean,
      default: false
    }
  },
  salary: {
    basic: {
      type: Number,
      default: 0
    },
    allowances: {
      type: Number,
      default: 0
    },
    deductions: {
      type: Number,
      default: 0
    },
    currency: {
      type: String,
      default: 'USD'
    }
  },
  workSchedule: {
    shift: {
      type: String,
      enum: ['morning', 'evening', 'night', 'flexible'],
      default: 'morning'
    },
    workingDays: [{
      type: String,
      enum: ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday']
    }],
    workingHours: {
      start: {
        type: String,
        default: '09:00'
      },
      end: {
        type: String,
        default: '18:00'
      }
    }
  },

  // D. Skills & Certifications
  skills: [{
    name: {
      type: String,
      required: true
    },
    level: {
      type: String,
      enum: ['beginner', 'intermediate', 'advanced', 'expert'],
      default: 'intermediate'
    },
    yearsOfExperience: {
      type: Number,
      default: 0
    }
  }],
  certifications: [{
    name: {
      type: String,
      required: true
    },
    issuingOrganization: {
      type: String,
      required: true
    },
    issueDate: {
      type: Date,
      required: true
    },
    expiryDate: {
      type: Date,
      default: null
    },
    certificateNumber: {
      type: String,
      required: true
    },
    status: {
      type: String,
      enum: ['active', 'expired', 'revoked'],
      default: 'active'
    }
  }],
  qualifications: [{
    degree: {
      type: String,
      required: true
    },
    institution: {
      type: String,
      required: true
    },
    fieldOfStudy: {
      type: String,
      required: true
    },
    startYear: {
      type: Number,
      required: true
    },
    endYear: {
      type: Number,
      required: true
    },
    grade: {
      type: String,
      default: null
    }
  }],
  experience: [{
    company: {
      type: String,
      required: true
    },
    position: {
      type: String,
      required: true
    },
    startDate: {
      type: Date,
      required: true
    },
    endDate: {
      type: Date,
      default: null
    },
    description: {
      type: String,
      default: null
    }
  }],

  // E. Documents
  documents: {
    cnic: {
      number: {
        type: String,
        default: null
      },
      issueDate: {
        type: Date,
        default: null
      },
      expiryDate: {
        type: Date,
        default: null
      },
      frontImage: {
        type: String,
        default: null
      },
      backImage: {
        type: String,
        default: null
      }
    },
    contract: {
      documentNumber: {
        type: String,
        default: null
      },
      startDate: {
        type: Date,
        default: null
      },
      endDate: {
        type: Date,
        default: null
      },
      documentFile: {
        type: String,
        default: null
      },
      status: {
        type: String,
        enum: ['active', 'expired', 'terminated'],
        default: 'active'
      }
    },
    degree: {
      degreeName: {
        type: String,
        default: null
      },
      institution: {
        type: String,
        default: null
      },
      year: {
        type: Number,
        default: null
      },
      documentFile: {
        type: String,
        default: null
      }
    },
    certificates: [{
      name: {
        type: String,
        required: true
      },
      issuingOrganization: {
        type: String,
        required: true
      },
      issueDate: {
        type: Date,
        required: true
      },
      documentFile: {
        type: String,
        default: null
      }
    }],
    resume: {
      fileName: {
        type: String,
        default: null
      },
      uploadDate: {
        type: Date,
        default: Date.now
      },
      documentFile: {
        type: String,
        default: null
      }
    },
    otherDocuments: [{
      name: {
        type: String,
        required: true
      },
      description: {
        type: String,
        default: null
      },
      uploadDate: {
        type: Date,
        default: Date.now
      },
      documentFile: {
        type: String,
        default: null
      }
    }]
  },

  // Additional fields
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: false,
    default: null
  },
  reportingManager: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Employee',
    default: null
  },
  notes: {
    type: String,
    default: null
  },
  performanceReviews: [{
    date: {
      type: Date,
      required: true
    },
    reviewer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Employee',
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
    },
    goals: [{
      description: String,
      status: {
        type: String,
        enum: ['pending', 'in_progress', 'completed', 'cancelled'],
        default: 'pending'
      }
    }]
  }],
  leaveBalance: {
    annual: {
      type: Number,
      default: 0
    },
    sick: {
      type: Number,
      default: 0
    },
    casual: {
      type: Number,
      default: 0
    },
    carryForward: {
      type: Number,
      default: 0
    }
  },
  attendanceSummary: {
    totalDays: {
      type: Number,
      default: 0
    },
    presentDays: {
      type: Number,
      default: 0
    },
    absentDays: {
      type: Number,
      default: 0
    },
    lateDays: {
      type: Number,
      default: 0
    },
    halfDays: {
      type: Number,
      default: 0
    }
  },
  status: {
    type: String,
    enum: ['active', 'inactive', 'suspended'],
    default: 'active'
  },
  // Biometric Facial Recognition Data (Mobile-Unlock Grade)
  biometricData: {
    isEnrolled: {
      type: Boolean,
      default: false
    },
    enrolledAt: {
      type: Date,
      default: null
    },
    sampleCount: {
      type: Number,
      default: 0
    },
    faceEncodings: [{
      type: [Number], // 128-dimensional floating point embedding vectors
      default: []
    }],
    templateVector: {
      type: [Number], // Centroid / averaged normalized unit vector
      default: []
    },
    lastVerifiedAt: {
      type: Date,
      default: null
    },
    qualityScore: {
      type: Number,
      default: 0
    },
    enrollmentToken: {
      type: String,
      default: null,
      index: true
    },
    enrollmentTokenExpires: {
      type: Date,
      default: null
    }
  },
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

// Update the updatedAt timestamp before saving
employeeSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

// Virtual for full name
employeeSchema.virtual('fullName').get(function() {
  return `${this.firstName} ${this.lastName}`;
});

// Ensure virtuals are included in JSON
employeeSchema.set('toJSON', { virtuals: true });
employeeSchema.set('toObject', { virtuals: true });

module.exports = mongoose.model('Employee', employeeSchema);