const { prisma, withCompat, getTenantOrg } = require('../config/prisma');

const createAuditLog = async (req, res) => {
  try {
    let orgId = getTenantOrg(req) || req.body.organization || req.body.organizationId || req.user?.organization;
    if (!orgId) {
      const firstOrg = await prisma.organization.findFirst({ select: { id: true } });
      orgId = firstOrg?.id || null;
    }
    const auditLog = await prisma.auditLog.create({
      data: {
        organizationId: orgId,
        userId: req.user?.userId,
        userName: req.user?.name || 'System User',
        userEmail: req.user?.email || 'system@hrms.com',
        action: req.body.action || 'Action',
        module: req.body.module || 'other',
        subModule: req.body.subModule || null,
        entityType: req.body.entityType || 'System',
        entityId: String(req.body.entityId || 'N/A'),
        entityName: req.body.entityName || null,
        operation: req.body.operation || 'other',
        changes: req.body.changes || null,
        requestDetails: {
          ...(req.body.requestDetails || {}),
          method: req.method,
          endpoint: req.path,
          ipAddress: req.ip,
          userAgent: req.get('user-agent')
        },
        responseDetails: req.body.responseDetails || null,
        metadata: req.body.metadata || null
      }
    });

    res.status(201).json({
      success: true,
      message: 'Audit log created successfully',
      data: { auditLog: withCompat(auditLog) }
    });
  } catch (error) {
    console.error('❌ Create Audit Log Error:', error.message);
    res.status(500).json({ success: false, error: 'Failed to create audit log', details: error.message });
  }
};

const getAllAuditLogs = async (req, res) => {
  try {
    const { organization, user, module, operation, entityType, startDate, endDate, page = 1, limit = 50 } = req.query;
    const pageNum = parseInt(page) || 1;
    const limitNum = parseInt(limit) || 50;

    const where = {};
    const tenantOrg = getTenantOrg(req);
    if (tenantOrg) where.organizationId = tenantOrg;
    else if (organization) where.organizationId = organization;
    if (user) where.userId = user;
    if (module) where.module = module;
    if (operation) where.operation = operation;
    if (entityType) where.entityType = entityType;
    if (startDate || endDate) {
      where.createdAt = {};
      if (startDate) where.createdAt.gte = new Date(startDate);
      if (endDate) where.createdAt.lte = new Date(endDate);
    }

    const [auditLogs, total] = await Promise.all([
      prisma.auditLog.findMany({
        where,
        include: {
          user: { select: { id: true, name: true, email: true } },
          organization: { select: { id: true, name: true } }
        },
        orderBy: { createdAt: 'desc' },
        take: limitNum,
        skip: (pageNum - 1) * limitNum
      }),
      prisma.auditLog.count({ where })
    ]);

    res.status(200).json({
      success: true,
      data: {
        auditLogs: withCompat(auditLogs),
        pagination: { page: pageNum, limit: limitNum, total, pages: Math.ceil(total / limitNum) }
      }
    });
  } catch (error) {
    console.error('❌ Get Audit Logs Error:', error.message);
    res.status(500).json({ success: false, error: 'Failed to get audit logs', details: error.message });
  }
};

const getAuditLogById = async (req, res) => {
  try {
    const auditLog = await prisma.auditLog.findUnique({
      where: { id: req.params.id },
      include: {
        user: { select: { id: true, name: true, email: true } },
        organization: { select: { id: true, name: true } }
      }
    });

    if (!auditLog) return res.status(404).json({ success: false, error: 'Audit log not found' });
    res.status(200).json({ success: true, data: { auditLog: withCompat(auditLog) } });
  } catch (error) {
    console.error('❌ Get Audit Log Error:', error.message);
    res.status(500).json({ success: false, error: 'Failed to get audit log', details: error.message });
  }
};

const getAuditLogsByEntity = async (req, res) => {
  try {
    const { entityType, entityId } = req.params;
    const { page = 1, limit = 20 } = req.query;
    const pageNum = parseInt(page) || 1;
    const limitNum = parseInt(limit) || 20;

    const where = { entityType, entityId };
    const [auditLogs, total] = await Promise.all([
      prisma.auditLog.findMany({
        where,
        include: { user: { select: { id: true, name: true, email: true } } },
        orderBy: { createdAt: 'desc' },
        take: limitNum,
        skip: (pageNum - 1) * limitNum
      }),
      prisma.auditLog.count({ where })
    ]);

    res.status(200).json({
      success: true,
      data: {
        auditLogs: withCompat(auditLogs),
        pagination: { page: pageNum, limit: limitNum, total, pages: Math.ceil(total / limitNum) }
      }
    });
  } catch (error) {
    console.error('❌ Get Entity Audit Logs Error:', error.message);
    res.status(500).json({ success: false, error: 'Failed to get entity audit logs', details: error.message });
  }
};

const getAuditStatistics = async (req, res) => {
  try {
    const { organization, startDate, endDate } = req.query;
    const where = {};
    const tenantOrg = getTenantOrg(req);
    if (tenantOrg) where.organizationId = tenantOrg;
    else if (organization) where.organizationId = organization;
    if (startDate || endDate) {
      where.createdAt = {};
      if (startDate) where.createdAt.gte = new Date(startDate);
      if (endDate) where.createdAt.lte = new Date(endDate);
    }

    const [logs, recentLogs] = await Promise.all([
      prisma.auditLog.findMany({ where, select: { module: true, operation: true } }),
      prisma.auditLog.findMany({
        where,
        include: { user: { select: { id: true, name: true, email: true } } },
        orderBy: { createdAt: 'desc' },
        take: 10
      })
    ]);

    const modMap = {};
    const opMap = {};
    for (const l of logs) {
      modMap[l.module] = (modMap[l.module] || 0) + 1;
      opMap[l.operation] = (opMap[l.operation] || 0) + 1;
    }

    res.status(200).json({
      success: true,
      data: {
        stats: {
          totalLogs: logs.length,
          byModule: Object.entries(modMap).map(([_id, count]) => ({ _id, count })).sort((a, b) => b.count - a.count),
          byOperation: Object.entries(opMap).map(([_id, count]) => ({ _id, count })).sort((a, b) => b.count - a.count),
          byStatus: [{ _id: 'success', count: logs.length }],
          bySeverity: [{ _id: 'low', count: logs.length }],
          recentLogs: withCompat(recentLogs)
        }
      }
    });
  } catch (error) {
    console.error('❌ Get Audit Statistics Error:', error.message);
    res.status(500).json({ success: false, error: 'Failed to get audit statistics', details: error.message });
  }
};

const deleteAuditLogs = async (req, res) => {
  try {
    const { beforeDate } = req.query;
    const where = {};
    if (beforeDate) where.createdAt = { lt: new Date(beforeDate) };

    const result = await prisma.auditLog.deleteMany({ where });
    res.status(200).json({
      success: true,
      message: 'Audit logs deleted successfully',
      data: { deletedCount: result.count }
    });
  } catch (error) {
    console.error('❌ Delete Audit Logs Error:', error.message);
    res.status(500).json({ success: false, error: 'Failed to delete audit logs', details: error.message });
  }
};

module.exports = {
  createAuditLog,
  getAllAuditLogs,
  getAuditLogById,
  getAuditLogsByEntity,
  getAuditStatistics,
  deleteAuditLogs
};
