const DocumentService = require('../services/documentService');
const Document = require('../models/Document');
const path = require('path');
const fs = require('fs');

// Upload Document
const uploadDocument = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        error: 'No file uploaded'
      });
    }

    const { organization, employee, module, referenceId, documentType, description, tags, isPublic, expiresAt } = req.body;

    const documentData = {
      organization,
      uploadedBy: req.user.userId,
      employee: employee || null,
      module,
      referenceId: referenceId || null,
      documentType,
      fileName: req.file.filename,
      originalName: req.file.originalname,
      fileUrl: `/uploads/${module}/${req.file.filename}`,
      filePath: req.file.path,
      fileSize: req.file.size,
      mimeType: req.file.mimetype,
      fileExtension: path.extname(req.file.originalname),
      description: description || null,
      tags: tags ? tags.split(',').map(tag => tag.trim()) : [],
      isPublic: isPublic === 'true',
      expiresAt: expiresAt ? new Date(expiresAt) : null,
      metadata: {
        originalName: req.file.originalname,
        encoding: req.file.encoding
      }
    };

    const document = await DocumentService.createDocument(documentData);

    await document.populate('uploadedBy', 'name email');
    await document.populate('employee', 'fullName email');

    res.status(201).json({
      success: true,
      message: 'Document uploaded successfully',
      data: { document }
    });
  } catch (error) {
    console.error('❌ Upload Document Error:', error.message);
    res.status(500).json({
      success: false,
      error: 'Failed to upload document',
      details: error.message
    });
  }
};

// Get Documents
const getDocuments = async (req, res) => {
  try {
    const { organization, module, employee, referenceId, documentType, status, page = 1, limit = 20 } = req.query;

    let documents;
    
    if (module) {
      documents = await DocumentService.getDocumentsByModule(organization, module, {
        employee,
        referenceId,
        documentType
      });
    } else if (employee) {
      documents = await DocumentService.getDocumentsByEmployee(employee, {
        module,
        documentType
      });
    } else {
      const query = { organization };
      if (status) query.status = status;
      if (module) query.module = module;
      if (documentType) query.documentType = documentType;
      
      documents = await Document.find(query)
        .populate('uploadedBy', 'name email')
        .populate('employee', 'fullName email')
        .sort({ createdAt: -1 })
        .limit(limit * 1)
        .skip((page - 1) * limit);
    }

    const total = await Document.countDocuments({ organization, status: 'active' });

    res.status(200).json({
      success: true,
      data: {
        documents,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / limit)
        }
      }
    });
  } catch (error) {
    console.error('❌ Get Documents Error:', error.message);
    res.status(500).json({
      success: false,
      error: 'Failed to get documents',
      details: error.message
    });
  }
};

// Get Document by ID
const getDocumentById = async (req, res) => {
  try {
    const document = await DocumentService.getDocumentById(req.params.id);

    if (!document) {
      return res.status(404).json({
        success: false,
        error: 'Document not found'
      });
    }

    res.status(200).json({
      success: true,
      data: { document }
    });
  } catch (error) {
    console.error('❌ Get Document Error:', error.message);
    res.status(500).json({
      success: false,
      error: 'Failed to get document',
      details: error.message
    });
  }
};

// Download Document
const downloadDocument = async (req, res) => {
  try {
    const documentId = req.params.id;
    const userId = req.user.userId;
    const userRole = req.user.role;

    // Validate access
    const accessCheck = await DocumentService.validateDocumentAccess(documentId, userId, userRole);
    if (!accessCheck.allowed) {
      return res.status(403).json({
        success: false,
        error: accessCheck.reason
      });
    }

    // Get file path
    const { filePath, fileName, mimeType } = await DocumentService.getFilePath(documentId);

    // Increment download count
    await DocumentService.incrementDownloadCount(documentId);

    // Send file
    res.download(filePath, fileName);
  } catch (error) {
    console.error('❌ Download Document Error:', error.message);
    res.status(500).json({
      success: false,
      error: 'Failed to download document',
      details: error.message
    });
  }
};

// Update Document
const updateDocument = async (req, res) => {
  try {
    const { description, tags, isPublic, expiresAt } = req.body;

    const updateData = {};
    if (description !== undefined) updateData.description = description;
    if (tags !== undefined) updateData.tags = tags.split(',').map(tag => tag.trim());
    if (isPublic !== undefined) updateData.isPublic = isPublic === 'true';
    if (expiresAt !== undefined) updateData.expiresAt = new Date(expiresAt);

    const document = await DocumentService.updateDocument(req.params.id, updateData);

    if (!document) {
      return res.status(404).json({
        success: false,
        error: 'Document not found'
      });
    }

    await document.populate('uploadedBy', 'name email');
    await document.populate('employee', 'fullName email');

    res.status(200).json({
      success: true,
      message: 'Document updated successfully',
      data: { document }
    });
  } catch (error) {
    console.error('❌ Update Document Error:', error.message);
    res.status(500).json({
      success: false,
      error: 'Failed to update document',
      details: error.message
    });
  }
};

// Upload New Version
const uploadNewVersion = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        error: 'No file uploaded'
      });
    }

    const documentId = req.params.id;
    const userId = req.user.userId;

    const newFileInfo = {
      fileUrl: `/uploads/${req.body.module || 'general'}/${req.file.filename}`,
      filePath: req.file.path,
      fileName: req.file.filename,
      originalName: req.file.originalname,
      fileSize: req.file.size,
      mimeType: req.file.mimetype,
      fileExtension: path.extname(req.file.originalname)
    };

    const document = await DocumentService.createNewVersion(documentId, newFileInfo, userId);

    await document.populate('uploadedBy', 'name email');
    await document.populate('employee', 'fullName email');

    res.status(200).json({
      success: true,
      message: 'New version uploaded successfully',
      data: { document }
    });
  } catch (error) {
    console.error('❌ Upload New Version Error:', error.message);
    res.status(500).json({
      success: false,
      error: 'Failed to upload new version',
      details: error.message
    });
  }
};

// Delete Document
const deleteDocument = async (req, res) => {
  try {
    const document = await DocumentService.deleteDocument(req.params.id);

    if (!document) {
      return res.status(404).json({
        success: false,
        error: 'Document not found'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Document deleted successfully'
    });
  } catch (error) {
    console.error('❌ Delete Document Error:', error.message);
    res.status(500).json({
      success: false,
      error: 'Failed to delete document',
      details: error.message
    });
  }
};

// Hard Delete Document (Admin only)
const hardDeleteDocument = async (req, res) => {
  try {
    const document = await DocumentService.hardDeleteDocument(req.params.id);

    res.status(200).json({
      success: true,
      message: 'Document permanently deleted'
    });
  } catch (error) {
    console.error('❌ Hard Delete Document Error:', error.message);
    res.status(500).json({
      success: false,
      error: 'Failed to permanently delete document',
      details: error.message
    });
  }
};

// Get Document Statistics
const getDocumentStatistics = async (req, res) => {
  try {
    const { organization } = req.query;
    const statistics = await DocumentService.getDocumentStatistics(organization);

    res.status(200).json({
      success: true,
      data: { statistics }
    });
  } catch (error) {
    console.error('❌ Get Document Statistics Error:', error.message);
    res.status(500).json({
      success: false,
      error: 'Failed to get document statistics',
      details: error.message
    });
  }
};

// Cleanup Expired Documents (Admin only)
const cleanupExpiredDocuments = async (req, res) => {
  try {
    const result = await DocumentService.cleanupExpiredDocuments();

    res.status(200).json({
      success: true,
      message: 'Expired documents cleaned up',
      data: result
    });
  } catch (error) {
    console.error('❌ Cleanup Expired Documents Error:', error.message);
    res.status(500).json({
      success: false,
      error: 'Failed to cleanup expired documents',
      details: error.message
    });
  }
};

module.exports = {
  uploadDocument,
  getDocuments,
  getDocumentById,
  downloadDocument,
  updateDocument,
  uploadNewVersion,
  deleteDocument,
  hardDeleteDocument,
  getDocumentStatistics,
  cleanupExpiredDocuments
};