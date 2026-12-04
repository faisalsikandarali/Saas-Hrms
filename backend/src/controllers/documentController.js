const DocumentService = require('../services/documentService');
const path = require('path');
const { prisma, withCompat, getTenantOrg } = require('../config/prisma');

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
    const orgId = getTenantOrg(req) || organization;

    const documentData = {
      organizationId: orgId,
      uploadedById: req.user.userId,
      employeeId: employee || null,
      module: module || 'general',
      referenceId: referenceId || null,
      documentType: documentType || 'other',
      fileName: req.file.filename,
      originalName: req.file.originalname,
      fileUrl: `/uploads/${module || 'general'}/${req.file.filename}`,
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
    const pageNum = parseInt(page) || 1;
    const limitNum = parseInt(limit) || 20;
    const orgId = getTenantOrg(req) || organization;

    let documents;
    if (module && orgId) {
      documents = await DocumentService.getDocumentsByModule(orgId, module, {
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
      const where = {};
      if (orgId) where.organizationId = orgId;
      if (status) where.status = status;
      if (module) where.module = module;
      if (documentType) where.documentType = documentType;

      const raw = await prisma.document.findMany({
        where,
        include: {
          uploadedBy: { select: { id: true, name: true, email: true } },
          employee: { select: { id: true, firstName: true, lastName: true, email: true } }
        },
        orderBy: { createdAt: 'desc' },
        take: limitNum,
        skip: (pageNum - 1) * limitNum
      });
      documents = withCompat(raw);
    }

    const countWhere = { status: 'active' };
    if (orgId) countWhere.organizationId = orgId;
    const total = await prisma.document.count({ where: countWhere });

    res.status(200).json({
      success: true,
      data: {
        documents,
        pagination: {
          page: pageNum,
          limit: limitNum,
          total,
          pages: Math.ceil(total / limitNum)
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
      return res.status(404).json({ success: false, error: 'Document not found' });
    }
    res.status(200).json({ success: true, data: { document } });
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
    const accessCheck = await DocumentService.validateDocumentAccess(documentId, req.user.userId, req.user.role);
    if (!accessCheck.allowed) {
      return res.status(403).json({ success: false, error: accessCheck.reason });
    }

    const { filePath, fileName } = await DocumentService.getFilePath(documentId);
    await DocumentService.incrementDownloadCount(documentId);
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
    if (tags !== undefined) updateData.tags = Array.isArray(tags) ? tags : tags.split(',').map(tag => tag.trim());
    if (isPublic !== undefined) updateData.isPublic = isPublic === true || isPublic === 'true';
    if (expiresAt !== undefined) updateData.expiresAt = new Date(expiresAt);

    const document = await DocumentService.updateDocument(req.params.id, updateData);
    if (!document) {
      return res.status(404).json({ success: false, error: 'Document not found' });
    }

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
      return res.status(400).json({ success: false, error: 'No file uploaded' });
    }

    const newFileInfo = {
      fileUrl: `/uploads/${req.body.module || 'general'}/${req.file.filename}`,
      filePath: req.file.path,
      fileName: req.file.filename,
      originalName: req.file.originalname,
      fileSize: req.file.size,
      mimeType: req.file.mimetype,
      fileExtension: path.extname(req.file.originalname)
    };

    const document = await DocumentService.createNewVersion(req.params.id, newFileInfo, req.user.userId);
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
      return res.status(404).json({ success: false, error: 'Document not found' });
    }
    res.status(200).json({ success: true, message: 'Document deleted successfully' });
  } catch (error) {
    console.error('❌ Delete Document Error:', error.message);
    res.status(500).json({
      success: false,
      error: 'Failed to delete document',
      details: error.message
    });
  }
};

// Hard Delete Document
const hardDeleteDocument = async (req, res) => {
  try {
    await DocumentService.hardDeleteDocument(req.params.id);
    res.status(200).json({ success: true, message: 'Document permanently deleted' });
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
    const orgId = getTenantOrg(req) || req.query.organization;
    const statistics = await DocumentService.getDocumentStatistics(orgId);
    res.status(200).json({ success: true, data: { statistics } });
  } catch (error) {
    console.error('❌ Get Document Statistics Error:', error.message);
    res.status(500).json({
      success: false,
      error: 'Failed to get document statistics',
      details: error.message
    });
  }
};

// Cleanup Expired Documents
const cleanupExpiredDocuments = async (req, res) => {
  try {
    const orgId = getTenantOrg(req) || req.query.organization;
    const where = { expiryDate: { lt: new Date() } };
    if (orgId) where.organizationId = orgId;
    const result = await prisma.document.deleteMany({ where });
    res.status(200).json({
      success: true,
      message: `Cleaned up ${result.count} expired documents`,
      data: { deletedCount: result.count }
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
