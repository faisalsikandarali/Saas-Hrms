const mongoose = require('mongoose');

const documentSchema = new mongoose.Schema({
  organization: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Organization',
    required: true,
    index: true
  },
  uploadedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },
  employee: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Employee',
    required: false,
    index: true
  },
  module: {
    type: String,
    required: true,
    enum: ['employee', 'recruitment', 'training', 'payroll', 'leave', 'general'],
    index: true
  },
  referenceId: {
    type: mongoose.Schema.Types.ObjectId,
    required: false,
    index: true
  },
  documentType: {
    type: String,
    required: true,
    enum: [
      'cnic',
      'contract',
      'degree',
      'certificate',
      'resume',
      'cover_letter',
      'leave_document',
      'payroll_document',
      'training_certificate',
      'payslip',
      'other'
    ],
    index: true
  },
  fileName: {
    type: String,
    required: true,
    trim: true
  },
  originalName: {
    type: String,
    required: true,
    trim: true
  },
  fileUrl: {
    type: String,
    required: true
  },
  filePath: {
    type: String,
    required: true
  },
  fileSize: {
    type: Number,
    required: true
  },
  mimeType: {
    type: String,
    required: true
  },
  fileExtension: {
    type: String,
    required: true
  },
  status: {
    type: String,
    enum: ['active', 'expired', 'deleted'],
    default: 'active',
    index: true
  },
  expiresAt: {
    type: Date,
    default: null,
    index: true
  },
  description: {
    type: String,
    default: null
  },
  tags: [{
    type: String,
    trim: true
  }],
  metadata: {
    type: mongoose.Schema.Types.Mixed,
    default: {}
  },
  isPublic: {
    type: Boolean,
    default: false
  },
  downloadCount: {
    type: Number,
    default: 0
  },
  lastDownloadedAt: {
    type: Date,
    default: null
  },
  version: {
    type: Number,
    default: 1
  },
  previousVersions: [{
    fileUrl: String,
    filePath: String,
    uploadedAt: Date,
    uploadedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    }
  }]
}, {
  timestamps: true
});

// Indexes for better query performance
documentSchema.index({ organization: 1, module: 1, status: 1 });
documentSchema.index({ employee: 1, documentType: 1, status: 1 });
documentSchema.index({ referenceId: 1, module: 1 });
documentSchema.index({ uploadedBy: 1, createdAt: -1 });
documentSchema.index({ expiresAt: 1, status: 1 });

// Static method to get documents by module
documentSchema.statics.getByModule = async function(organization, module, options = {}) {
  const query = { organization, module, status: 'active' };
  if (options.employee) query.employee = options.employee;
  if (options.referenceId) query.referenceId = options.referenceId;
  if (options.documentType) query.documentType = options.documentType;
  
  return this.find(query)
    .populate('uploadedBy', 'name email')
    .populate('employee', 'fullName email')
    .sort({ createdAt: -1 });
};

// Static method to get documents by employee
documentSchema.statics.getByEmployee = async function(employeeId, options = {}) {
  const query = { employee: employeeId, status: 'active' };
  if (options.module) query.module = options.module;
  if (options.documentType) query.documentType = options.documentType;
  
  return this.find(query)
    .populate('uploadedBy', 'name email')
    .sort({ createdAt: -1 });
};

// Static method to mark document as expired
documentSchema.statics.markExpired = async function() {
  return this.updateMany(
    { expiresAt: { $lt: new Date() }, status: 'active' },
    { status: 'expired' }
  );
};

// Instance method to increment download count
documentSchema.methods.incrementDownload = async function() {
  this.downloadCount += 1;
  this.lastDownloadedAt = new Date();
  return this.save();
};

// Instance method to create new version
documentSchema.methods.createNewVersion = async function(newFileInfo, uploadedBy) {
  // Save current version as previous
  this.previousVersions.push({
    fileUrl: this.fileUrl,
    filePath: this.filePath,
    uploadedAt: this.createdAt,
    uploadedBy: this.uploadedBy
  });
  
  // Update with new version
  this.fileUrl = newFileInfo.fileUrl;
  this.filePath = newFileInfo.filePath;
  this.fileName = newFileInfo.fileName;
  this.originalName = newFileInfo.originalName;
  this.fileSize = newFileInfo.fileSize;
  this.mimeType = newFileInfo.mimeType;
  this.fileExtension = newFileInfo.fileExtension;
  this.version += 1;
  this.uploadedBy = uploadedBy;
  
  return this.save();
};

module.exports = mongoose.model('Document', documentSchema);