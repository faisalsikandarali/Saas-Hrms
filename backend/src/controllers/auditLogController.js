const AuditLog = require('../models/AuditLog');

// Create Audit Log Entry
const createAuditLog = async (req, res) => {
  try {
    const auditData = {
      ...req.body,
      organization: req.body.organization || req.user?.organization,
      user: req.user?.userId,
      userName: req.user?.name,
      userEmail: req.user?.email,
      requestDetails: {
        ...req.body.requestDetails,
        method: req.method,
        endpoint: req.path,
        ipAddress: req.ip,
        userAgent: req.get('user-agent')
      }
    };

    const auditLog = new AuditLog(auditData);
    await auditLog.save();

    res.status(201).json({
      success: true,
      message: 'Audit log created successfully',
      data: { auditLog }
    });
  } catch (error) {
    console.error('❌ Create Audit Log Error:', error.message);
    res.status(500).json({
      success: false,
      error: 'Failed to create audit log',
      details: error.message
    });
  }
};

// Get All Audit Logs with Filters
const getAllAuditLogs = async (req, res) => {
  try {
    const {
      organization,
      user,
      module,
      operation,
      status,
      severity,
      entityType,
      startDate,
      endDate,
      page = 1,
      limit = 50
    } = req.query;

    const query = {};
    if (organization) query.organization = organization;
    if (user) query.user = user;
    if (module) query.module = module;
    if (operation) query.operation = operation;
    if (status) query.status = status;
    if (severity) query.severity = severity;
    if (entityType) query.entityType = entityType;
    if (startDate || endDate) {
      query.timestamp = {};
      if (startDate) query.timestamp.$gte = new Date(startDate);
      if (endDate) query.timestamp.$lte = new Date(endDate);
    }

    const auditLogs = await AuditLog.find(query)
      .populate('user', 'name email')
      .populate('organization', 'name')
      .sort({ timestamp: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await AuditLog.countDocuments(query);

    res.status(200).json({
      success: true,
      data: {
        auditLogs,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / limit)
        }
      }
    });
  } catch (error) {
    console.error('❌ Get Audit Logs Error:', error.message);
    res.status(500).json({
      success: false,
      error: 'Failed to get audit logs',
      details: error.message
    });
  }
};

// Get Audit Log by ID
const getAuditLogById = async (req, res) => {
  try {
    const auditLog = await AuditLog.findById(req.params.id)
      .populate('user', 'name email')
      .populate('organization', 'name')
      .populate('branch', 'name')
      .populate('department', 'name')
      .populate('team', 'name');

    if (!auditLog) {
      return res.status(404).json({
        success: false,
        error: 'Audit log not found'
      });
    }

    res.status(200).json({
      success: true,
      data: { auditLog }
    });
  } catch (error) {
    console.error('❌ Get Audit Log Error:', error.message);
    res.status(500).json({
      success: false,
      error: 'Failed to get audit log',
      details: error.message
    });
  }
};

// Get Audit Logs by Entity
const getAuditLogsByEntity = async (req, res) => {
  try {
    const { entityType, entityId } = req.params;
    const { page = 1, limit = 20 } = req.query;

    const auditLogs = await AuditLog.find({ entityType, entityId })
      .populate('user', 'name email')
      .sort({ timestamp: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await AuditLog.countDocuments({ entityType, entityId });

    res.status(200).json({
      success: true,
      data: {
        auditLogs,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / limit)
        }
      }
    });
  } catch (error) {
    console.error('❌ Get Entity Audit Logs Error:', error.message);
    res.status(500).json({
      success: false,
      error: 'Failed to get entity audit logs',
      details: error.message
    });
  }
};

// Get Audit Statistics
const getAuditStatistics = async (req, res) => {
  try {
    const { organization, startDate, endDate } = req.query;

    const query = {};
    if (organization) query.organization = organization;
    if (startDate || endDate) {
      query.timestamp = {};
      if (startDate) query.timestamp.$gte = new Date(startDate);
      if (endDate) query.timestamp.$lte = new Date(endDate);
    }

    const stats = {
      totalLogs: await AuditLog.countDocuments(query),
      byModule: await AuditLog.aggregate([
        { $match: query },
        { $group: { _id: '$module', count: { $sum: 1 } } },
        { $sort: { count: -1 } }
      ]),
      byOperation: await AuditLog.aggregate([
        { $match: query },
        { $group: { _id: '$operation', count: { $sum: 1 } } },
        { $sort: { count: -1 } }
      ]),
      byStatus: await AuditLog.aggregate([
        { $match: query },
        { $group: { _id: '$status', count: { $sum: 1 } } }
      ]),
      bySeverity: await AuditLog.aggregate([
        { $match: query },
        { $group: { _id: '$severity', count: { $sum: 1 } } }
      ]),
      recentLogs: await AuditLog.find(query)
        .populate('user', 'name email')
        .sort({ timestamp: -1 })
        .limit(10)
    };

    res.status(200).json({
      success: true,
      data: { stats }
    });
  } catch (error) {
    console.error('❌ Get Audit Statistics Error:', error.message);
    res.status(500).json({
      success: false,
      error: 'Failed to get audit statistics',
      details: error.message
    });
  }
};

// Delete Audit Logs (for cleanup)
const deleteAuditLogs = async (req, res) => {
  try {
    const { beforeDate } = req.query;
    
    const query = {};
    if (beforeDate) {
      query.timestamp = { $lt: new Date(beforeDate) };
    }

    const result = await AuditLog.deleteMany(query);

    res.status(200).json({
      success: true,
      message: 'Audit logs deleted successfully',
      data: { deletedCount: result.deletedCount }
    });
  } catch (error) {
    console.error('❌ Delete Audit Logs Error:', error.message);
    res.status(500).json({
      success: false,
      error: 'Failed to delete audit logs',
      details: error.message
    });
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
