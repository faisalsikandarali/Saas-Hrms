const fs = require('fs');
const { prisma, withCompat } = require('../config/prisma');

const DOC_INCLUDE = {
  uploadedBy: { select: { id: true, name: true, email: true } },
  employee: { select: { id: true, firstName: true, lastName: true, email: true } }
};

class DocumentService {
  static async createDocument(documentData) {
    const doc = await prisma.document.create({
      data: {
        organizationId: documentData.organizationId || documentData.organization,
        uploadedById: documentData.uploadedById || documentData.uploadedBy,
        employeeId: documentData.employeeId || documentData.employee || null,
        module: documentData.module,
        referenceId: documentData.referenceId || null,
        documentType: documentData.documentType,
        fileName: documentData.fileName,
        originalName: documentData.originalName,
        fileUrl: documentData.fileUrl,
        filePath: documentData.filePath,
        fileSize: documentData.fileSize,
        mimeType: documentData.mimeType,
        fileExtension: documentData.fileExtension,
        description: documentData.description || null,
        tags: documentData.tags || [],
        isPublic: Boolean(documentData.isPublic),
        expiresAt: documentData.expiresAt || null,
        metadata: documentData.metadata || {},
        previousVersions: []
      },
      include: DOC_INCLUDE
    });
    return withCompat(doc);
  }

  static async getDocumentsByModule(organizationId, module, options = {}) {
    const where = { organizationId, module, status: 'active' };
    if (options.employee) where.employeeId = options.employee;
    if (options.referenceId) where.referenceId = options.referenceId;
    if (options.documentType) where.documentType = options.documentType;

    const docs = await prisma.document.findMany({
      where,
      include: DOC_INCLUDE,
      orderBy: { createdAt: 'desc' }
    });
    return withCompat(docs);
  }

  static async getDocumentsByEmployee(employeeId, options = {}) {
    const where = { employeeId, status: 'active' };
    if (options.module) where.module = options.module;
    if (options.documentType) where.documentType = options.documentType;

    const docs = await prisma.document.findMany({
      where,
      include: DOC_INCLUDE,
      orderBy: { createdAt: 'desc' }
    });
    return withCompat(docs);
  }

  static async getDocumentById(documentId) {
    const doc = await prisma.document.findUnique({
      where: { id: documentId },
      include: DOC_INCLUDE
    });
    return withCompat(doc);
  }

  static async updateDocument(documentId, updateData) {
    try {
      const doc = await prisma.document.update({
        where: { id: documentId },
        data: updateData,
        include: DOC_INCLUDE
      });
      return withCompat(doc);
    } catch (e) {
      if (e.code === 'P2025') return null;
      throw e;
    }
  }

  static async deleteDocument(documentId) {
    try {
      const doc = await prisma.document.update({
        where: { id: documentId },
        data: { status: 'deleted' }
      });
      return withCompat(doc);
    } catch (e) {
      if (e.code === 'P2025') return null;
      throw e;
    }
  }

  static async hardDeleteDocument(documentId) {
    const document = await prisma.document.findUnique({ where: { id: documentId } });
    if (!document) {
      throw new Error('Document not found');
    }

    if (document.filePath && fs.existsSync(document.filePath)) {
      fs.unlinkSync(document.filePath);
    }

    await prisma.document.delete({ where: { id: documentId } });
    return withCompat(document);
  }

  static async incrementDownloadCount(documentId) {
    try {
      const doc = await prisma.document.update({
        where: { id: documentId },
        data: {
          downloadCount: { increment: 1 },
          lastDownloadedAt: new Date()
        }
      });
      return withCompat(doc);
    } catch {
      return null;
    }
  }

  static async createNewVersion(documentId, newFileInfo, uploadedBy) {
    const document = await prisma.document.findUnique({ where: { id: documentId } });
    if (!document) {
      throw new Error('Document not found');
    }

    const prevVersions = Array.isArray(document.previousVersions) ? document.previousVersions : [];
    prevVersions.push({
      fileUrl: document.fileUrl,
      filePath: document.filePath,
      fileName: document.fileName,
      version: document.version,
      uploadedAt: document.updatedAt,
      uploadedBy: document.uploadedById
    });

    const updated = await prisma.document.update({
      where: { id: documentId },
      data: {
        fileUrl: newFileInfo.fileUrl,
        filePath: newFileInfo.filePath,
        fileName: newFileInfo.fileName,
        originalName: newFileInfo.originalName,
        fileSize: newFileInfo.fileSize,
        mimeType: newFileInfo.mimeType,
        fileExtension: newFileInfo.fileExtension,
        version: document.version + 1,
        previousVersions: prevVersions,
        uploadedById: uploadedBy
      },
      include: DOC_INCLUDE
    });
    return withCompat(updated);
  }

  static async markExpiredDocuments() {
    return prisma.document.updateMany({
      where: {
        expiresAt: { lt: new Date() },
        status: 'active'
      },
      data: { status: 'expired' }
    });
  }

  static async getDocumentStatistics(organizationId) {
    const docs = await prisma.document.findMany({
      where: { organizationId, status: 'active' },
      select: { module: true, documentType: true, fileSize: true, expiresAt: true }
    });

    const moduleMap = {};
    const typeMap = {};
    let totalSize = 0;
    let expiringSoon = 0;
    const soonThreshold = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);

    for (const d of docs) {
      moduleMap[d.module] = (moduleMap[d.module] || 0) + 1;
      typeMap[d.documentType] = (typeMap[d.documentType] || 0) + 1;
      totalSize += d.fileSize || 0;
      if (d.expiresAt && d.expiresAt <= soonThreshold) expiringSoon++;
    }

    return {
      totalDocuments: docs.length,
      documentsByModule: Object.entries(moduleMap).map(([_id, count]) => ({ _id, count })),
      documentsByType: Object.entries(typeMap).map(([_id, count]) => ({ _id, count })),
      totalSize,
      expiringSoon
    };
  }

  static async cleanupExpiredDocuments() {
    const expiredDocuments = await prisma.document.findMany({
      where: { expiresAt: { lt: new Date() }, status: 'active' }
    });

    let deletedCount = 0;
    for (const document of expiredDocuments) {
      try {
        if (document.filePath && fs.existsSync(document.filePath)) {
          fs.unlinkSync(document.filePath);
        }
        await prisma.document.update({
          where: { id: document.id },
          data: { status: 'deleted' }
        });
        deletedCount++;
      } catch (error) {
        console.error(`Error deleting expired document ${document.id}:`, error.message);
      }
    }

    return { deletedCount, totalExpired: expiredDocuments.length };
  }

  static async validateDocumentAccess(documentId, userId, userRole) {
    const document = await prisma.document.findUnique({ where: { id: documentId } });
    if (!document) return { allowed: false, reason: 'Document not found' };
    if (document.status !== 'active') return { allowed: false, reason: 'Document is not active' };
    if (document.isPublic) return { allowed: true };
    if (document.uploadedById === userId) return { allowed: true };
    if (['super_admin', 'hr_manager', 'dept_manager', 'company_admin'].includes(userRole)) return { allowed: true };
    return { allowed: false, reason: 'Access denied' };
  }

  static async getFilePath(documentId) {
    const document = await prisma.document.findUnique({ where: { id: documentId } });
    if (!document) throw new Error('Document not found');
    if (document.status !== 'active') throw new Error('Document is not active');
    if (!fs.existsSync(document.filePath)) throw new Error('File not found on server');

    return {
      filePath: document.filePath,
      fileName: document.originalName,
      mimeType: document.mimeType
    };
  }
}

module.exports = DocumentService;
