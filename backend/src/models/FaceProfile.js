const mongoose = require('mongoose');

const faceProfileSchema = new mongoose.Schema({
  organization: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Organization',
    required: true,
    index: true
  },
  employee: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Employee',
    required: true,
    index: true
  },
  employeeId: {
    type: String,
    required: true,
    uppercase: true,
    trim: true,
    index: true
  },
  fullName: {
    type: String,
    required: true,
    trim: true
  },
  departmentName: {
    type: String,
    default: 'General'
  },
  photoUrl: {
    type: String,
    default: null
  },
  // Multiple 128-d face encodings (Center, Angles, Expressions) like Mobile Face Unlock
  faceEncodings: [{
    type: [Number],
    required: true
  }],
  // Normalized 128-d unit centroid vector for rapid dot-product comparison
  templateVector: {
    type: [Number],
    required: true
  },
  sampleCount: {
    type: Number,
    default: 1
  },
  // Mobile lock grade threshold: distance <= 0.45 or cosine similarity >= 0.88
  threshold: {
    type: Number,
    default: 0.45
  },
  qualityScore: {
    type: Number,
    default: 95
  },
  isActive: {
    type: Boolean,
    default: true
  },
  lastRecognizedAt: {
    type: Date,
    default: null
  },
  enrolledAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

// Compound index for lightning-fast tenant-scoped lookups
faceProfileSchema.index({ organization: 1, employeeId: 1 }, { unique: true });

faceProfileSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

module.exports = mongoose.model('FaceProfile', faceProfileSchema);
