const Document = require('../models/Document');
const fs = require('fs');
const path = require('path');

class DocumentService {
  /**
   * Create document record
   */
  static async createDocument(documentData) {
    try {
      const document = new Document(documentData);
      await document.save();
      return document;
    } catch (error) {
      console.error('❌ Document creation error:', error.message);
      throw error;
    }
  }

  /**
   * Get documents by module
   */
  static async getDocumentsByModule(organization, module, options = {}) {
    return Document.getByModule(organization, module, options);
  }

  /**
   * Get documents by employee
   */
  static async getDocumentsByEmployee(employeeId, options = {}) {
    return Document.getByEmployee(employeeId, options);
  }

  /**
   * Get document by ID
   */
  static async getDocumentById(documentId) {
    return Document.findById(documentId)
      .populate('uploadedBy', 'name email')
      .populate('employee', 'fullName email');
  }

  /**
   * Update document
   */
  static async updateDocument(documentId, updateData) {
    return Document.findByIdAndUpdate(
      documentId,
      { ...updateData, updatedAt: Date.now() },
      { new: true, runValidators: true }
    );
  }

  /**
   * Delete document (soft delete)
   */
  static async deleteDocument(documentId) {
    return Document.findByIdAndUpdate(
      documentId,
      { status: 'deleted', deletedAt: Date.now() },
      { new: true }
    );
  }

  /**
   * Hard delete document (remove file from disk)
   */
  static async hardDeleteDocument(documentId) {
    const document = await Document.findById(documentId);
    if (!document) {
      throw new Error('Document not found');
    }

    // Delete file from disk
    if (document.filePath && fs.existsSync(document.filePath)) {
      fs.unlinkSync(document.filePath);
    }

    // Delete document record
    await Document.findByIdAndDelete(documentId);
    return document;
  }

  /**
   * Increment download count
   */
  static async incrementDownloadCount(documentId) {
    const document = await Document.findById(documentId);
    if (document) {
      await document.incrementDownload();
    }
    return document;
  }

  /**
   * Create new version of document
   */
  static async createNewVersion(documentId, newFileInfo, uploadedBy) {
    const document = await Document.findById(documentId);
    if (!document) {
      throw new Error('Document not found');
    }

    return document.createNewVersion(newFileInfo, uploadedBy);
  }

  /**
   * Mark expired documents
   */
  static async markExpiredDocuments() {
    return Document.markExpired();
  }

  /**
   * Get document statistics
   */
  static async getDocumentStatistics(organization) {
    const totalDocuments = await Document.countDocuments({ organization, status: 'active' });
    
    const documentsByModule = await Document.aggregate([
      { $match: { organization, status: 'active' } },
      { $group: { _id: '$module', count: { $sum: 1 } } }
    ]);

    const documentsByType = await Document.aggregate([
      { $match: { organization, status: 'active' } },
      { $group: { _id: '$documentType', count: { $sum: 1 } } }
    ]);

    const totalSize = await Document.aggregate([
      { $match: { organization, status: 'active' } },
      { $group: { _id: null, totalSize: { $sum: '$fileSize' } } }
    ]);

    const expiringSoon = await Document.countDocuments({
      organization,
      status: 'active',
      expiresAt: { $lte: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000) }
    });

    return {
      totalDocuments,
      documentsByModule,
      documentsByType,
      totalSize: totalSize[0]?.totalSize || 0,
      expiringSoon
    };
  }

  /**
   * Clean up expired documents
   */
  static async cleanupExpiredDocuments() {
    const expiredDocuments = await Document.find({
      expiresAt: { $lt: new Date() },
      status: 'active'
    });

    let deletedCount = 0;
    for (const document of expiredDocuments) {
      try {
        if (document.filePath && fs.existsSync(document.filePath)) {
          fs.unlinkSync(document.filePath);
        }
        await Document.findByIdAndUpdate(document._id, { status: 'deleted' });
        deletedCount++;
      } catch (error) {
        console.error(`Error deleting expired document ${document._id}:`, error.message);
      }
    }

    return { deletedCount, totalExpired: expiredDocuments.length };
  }

  /**
   * Validate file access
   */
  static async validateDocumentAccess(documentId, userId, userRole) {
    const document = await Document.findById(documentId);
    if (!document) {
      return { allowed: false, reason: 'Document not found' };
    }

    if (document.status !== 'active') {
      return { allowed: false, reason: 'Document is not active' };
    }

    // Check if document is public
    if (document.isPublic) {
      return { allowed: true };
    }

    // Check if user is the uploader
    if (document.uploadedBy.toString() === userId) {
      return { allowed: true };
    }

    // Check if user is admin/manager
    if (['super_admin', 'hr_manager', 'dept_manager'].includes(userRole)) {
      return { allowed: true };
    }

    // Check if document belongs to employee's organization
    // (Additional logic can be added based on organization access rules)

    return { allowed: false, reason: 'Access denied' };
  }

  /**
   * Get file path for download
   */
  static getFilePath(documentId) {
    return new Promise(async (resolve, reject) => {
      try {
        const document = await Document.findById(documentId);
        if (!document) {
          return reject(new Error('Document not found'));
        }

        if (document.status !== 'active') {
          return reject(new Error('Document is not active'));
        }

        if (!fs.existsSync(document.filePath)) {
          return reject(new Error('File not found on server'));
        }

        resolve({
          filePath: document.filePath,
          fileName: document.originalName,
          mimeType: document.mimeType
        });
      } catch (error) {
        reject(error);
      }
    });
  }
}

module.exports = DocumentService;