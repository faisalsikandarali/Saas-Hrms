const Settings = require('../models/Settings');
const LeavePolicy = require('../models/LeavePolicy');
const HolidayCalendar = require('../models/HolidayCalendar');
const DashboardConfig = require('../models/DashboardConfig');
const AuditLog = require('../models/AuditLog');

// ============ Settings Management ============

// Get Settings
const getSettings = async (req, res) => {
  try {
    const { organization, category, group, status } = req.query;
    
    const query = {};
    if (organization) query.organization = organization;
    if (category) query.category = category;
    if (group) query.group = group;
    if (status) query.status = status;

    const settingsList = await Settings.find(query)
      .sort({ group: 1, order: 1 });

    // Group settings by category
    const groupedSettings = {};
    settingsList.forEach(setting => {
      if (!groupedSettings[setting.category]) {
        groupedSettings[setting.category] = [];
      }
      groupedSettings[setting.category].push(setting);
    });

    res.status(200).json({
      success: true,
      data: {
        settings: settingsList,
        grouped: groupedSettings
      }
    });
  } catch (error) {
    console.error('❌ Get Settings Error:', error.message);
    res.status(500).json({
      success: false,
      error: 'Failed to get settings',
      details: error.message
    });
  }
};

// Update Setting
const updateSetting = async (req, res) => {
  try {
    const { organization, category, key } = req.params;
    const { value } = req.body;
    
    const setting = await Settings.findOneAndUpdate(
      { organization, category, key },
      { value, updatedBy: req.user.userId },
      { new: true, upsert: true }
    );

    // Log the change
    await AuditLog.create({
      organization,
      user: req.user.userId,
      userName: req.user.name || 'Unknown',
      userEmail: req.user.email || 'Unknown',
      action: 'Update Setting',
      module: 'settings',
      subModule: category,
      entityType: 'Settings',
      entityId: setting._id.toString(),
      entityName: `${category}.${key}`,
      operation: 'update',
      changes: {
        after: value
      },
      status: 'success',
      severity: 'low'
    });

    res.status(200).json({
      success: true,
      message: 'Setting updated successfully',
      data: { setting }
    });
  } catch (error) {
    console.error('❌ Update Setting Error:', error.message);
    res.status(500).json({
      success: false,
      error: 'Failed to update setting',
      details: error.message
    });
  }
};

// Bulk Update Settings
const bulkUpdateSettings = async (req, res) => {
  try {
    const { organization } = req.params;
    const { settings } = req.body;
    
    const updatedSettings = [];
    
    for (const settingData of settings) {
      const { category, key, value } = settingData;
      
      const setting = await Settings.findOneAndUpdate(
        { organization, category, key },
        { value, updatedBy: req.user.userId },
        { new: true, upsert: true }
      );
      
      updatedSettings.push(setting);
    }

    res.status(200).json({
      success: true,
      message: 'Settings updated successfully',
      data: { settings: updatedSettings }
    });
  } catch (error) {
    console.error('❌ Bulk Update Settings Error:', error.message);
    res.status(500).json({
      success: false,
      error: 'Failed to bulk update settings',
      details: error.message
    });
  }
};

// ============ Leave Policy Management ============

// Create Leave Policy
const createLeavePolicy = async (req, res) => {
  try {
    const policyData = {
      ...req.body,
      createdBy: req.user.userId
    };

    const policy = new LeavePolicy(policyData);
    await policy.save();

    await policy.populate('organization', 'name');

    res.status(201).json({
      success: true,
      message: 'Leave policy created successfully',
      data: { policy }
    });
  } catch (error) {
    console.error('❌ Create Leave Policy Error:', error.message);
    res.status(500).json({
      success: false,
      error: 'Failed to create leave policy',
      details: error.message
    });
  }
};

// Get Leave Policies
const getLeavePolicies = async (req, res) => {
  try {
    const { organization, leaveType, status, page = 1, limit = 10 } = req.query;
    
    const query = {};
    if (organization) query.organization = organization;
    if (leaveType) query.leaveType = leaveType;
    if (status) query.status = status;

    const policies = await LeavePolicy.find(query)
      .populate('organization', 'name')
      .sort({ effectiveDate: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await LeavePolicy.countDocuments(query);

    res.status(200).json({
      success: true,
      data: {
        policies,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / limit)
        }
      }
    });
  } catch (error) {
    console.error('❌ Get Leave Policies Error:', error.message);
    res.status(500).json({
      success: false,
      error: 'Failed to get leave policies',
      details: error.message
    });
  }
};

// Update Leave Policy
const updateLeavePolicy = async (req, res) => {
  try {
    const policy = await LeavePolicy.findById(req.params.id);
    if (!policy) {
      return res.status(404).json({
        success: false,
        error: 'Leave policy not found'
      });
    }

    Object.assign(policy, req.body);
    policy.updatedBy = req.user.userId;
    await policy.save();

    res.status(200).json({
      success: true,
      message: 'Leave policy updated successfully',
      data: { policy }
    });
  } catch (error) {
    console.error('❌ Update Leave Policy Error:', error.message);
    res.status(500).json({
      success: false,
      error: 'Failed to update leave policy',
      details: error.message
    });
  }
};

// ============ Holiday Calendar Management ============

// Create Holiday Calendar
const createHolidayCalendar = async (req, res) => {
  try {
    const calendarData = {
      ...req.body,
      createdBy: req.user.userId
    };

    const calendar = new HolidayCalendar(calendarData);
    await calendar.save();

    await calendar.populate('organization', 'name');

    res.status(201).json({
      success: true,
      message: 'Holiday calendar created successfully',
      data: { calendar }
    });
  } catch (error) {
    console.error('❌ Create Holiday Calendar Error:', error.message);
    res.status(500).json({
      success: false,
      error: 'Failed to create holiday calendar',
      details: error.message
    });
  }
};

// Get Holiday Calendars
const getHolidayCalendars = async (req, res) => {
  try {
    const { organization, year, status, page = 1, limit = 10 } = req.query;
    
    const query = {};
    if (organization) query.organization = organization;
    if (year) query.year = parseInt(year);
    if (status) query.status = status;

    const calendars = await HolidayCalendar.find(query)
      .populate('organization', 'name')
      .sort({ year: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await HolidayCalendar.countDocuments(query);

    res.status(200).json({
      success: true,
      data: {
        calendars,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / limit)
        }
      }
    });
  } catch (error) {
    console.error('❌ Get Holiday Calendars Error:', error.message);
    res.status(500).json({
      success: false,
      error: 'Failed to get holiday calendars',
      details: error.message
    });
  }
};

// Add Holiday to Calendar
const addHoliday = async (req, res) => {
  try {
    const calendar = await HolidayCalendar.findById(req.params.id);
    if (!calendar) {
      return res.status(404).json({
        success: false,
        error: 'Holiday calendar not found'
      });
    }

    calendar.holidays.push(req.body);
    await calendar.save();

    res.status(200).json({
      success: true,
      message: 'Holiday added successfully',
      data: { calendar }
    });
  } catch (error) {
    console.error('❌ Add Holiday Error:', error.message);
    res.status(500).json({
      success: false,
      error: 'Failed to add holiday',
      details: error.message
    });
  }
};

// ============ Dashboard Configuration Management ============

// Create Dashboard Config
const createDashboardConfig = async (req, res) => {
  try {
    const configData = {
      ...req.body,
      createdBy: req.user.userId
    };

    const config = new DashboardConfig(configData);
    await config.save();

    await config.populate('organization', 'name');

    res.status(201).json({
      success: true,
      message: 'Dashboard configuration created successfully',
      data: { config }
    });
  } catch (error) {
    console.error('❌ Create Dashboard Config Error:', error.message);
    res.status(500).json({
      success: false,
      error: 'Failed to create dashboard configuration',
      details: error.message
    });
  }
};

// Get Dashboard Configs
const getDashboardConfigs = async (req, res) => {
  try {
    const { organization, user, role, status, page = 1, limit = 10 } = req.query;
    
    const query = {};
    if (organization) query.organization = organization;
    if (user) query.user = user;
    if (role) query.role = role;
    if (status) query.status = status;

    const configs = await DashboardConfig.find(query)
      .populate('organization', 'name')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await DashboardConfig.countDocuments(query);

    res.status(200).json({
      success: true,
      data: {
        configs,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / limit)
        }
      }
    });
  } catch (error) {
    console.error('❌ Get Dashboard Configs Error:', error.message);
    res.status(500).json({
      success: false,
      error: 'Failed to get dashboard configurations',
      details: error.message
    });
  }
};

// Update Dashboard Config
const updateDashboardConfig = async (req, res) => {
  try {
    const config = await DashboardConfig.findById(req.params.id);
    if (!config) {
      return res.status(404).json({
        success: false,
        error: 'Dashboard configuration not found'
      });
    }

    Object.assign(config, req.body);
    config.updatedBy = req.user.userId;
    await config.save();

    res.status(200).json({
      success: true,
      message: 'Dashboard configuration updated successfully',
      data: { config }
    });
  } catch (error) {
    console.error('❌ Update Dashboard Config Error:', error.message);
    res.status(500).json({
      success: false,
      error: 'Failed to update dashboard configuration',
      details: error.message
    });
  }
};

// ============ Audit Log Management ============

// Get Audit Logs
const getAuditLogs = async (req, res) => {
  try {
    const { organization, user, module, operation, status, severity, startDate, endDate, page = 1, limit = 50 } = req.query;
    
    const query = {};
    if (organization) query.organization = organization;
    if (user) query.user = user;
    if (module) query.module = module;
    if (operation) query.operation = operation;
    if (status) query.status = status;
    if (severity) query.severity = severity;
    if (startDate) query.timestamp = { $gte: new Date(startDate) };
    if (endDate) query.timestamp = { ...query.timestamp, $lte: new Date(endDate) };

    const logs = await AuditLog.find(query)
      .populate('user', 'name email')
      .sort({ timestamp: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await AuditLog.countDocuments(query);

    res.status(200).json({
      success: true,
      data: {
        logs,
        auditLogs: logs,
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

// Get Audit Log Statistics
const getAuditLogStatistics = async (req, res) => {
  try {
    const { organization, startDate, endDate } = req.query;
    
    const query = {};
    if (organization) query.organization = organization;
    if (startDate) query.timestamp = { $gte: new Date(startDate) };
    if (endDate) query.timestamp = { ...query.timestamp, $lte: new Date(endDate) };

    const logs = await AuditLog.find(query);
    
    const stats = {
      totalLogs: logs.length,
      byModule: {},
      byOperation: {},
      byStatus: {},
      bySeverity: {},
      successRate: 0
    };

    logs.forEach(log => {
      stats.byModule[log.module] = (stats.byModule[log.module] || 0) + 1;
      stats.byOperation[log.operation] = (stats.byOperation[log.operation] || 0) + 1;
      stats.byStatus[log.status] = (stats.byStatus[log.status] || 0) + 1;
      stats.bySeverity[log.severity] = (stats.bySeverity[log.severity] || 0) + 1;
    });

    if (logs.length > 0) {
      stats.successRate = (stats.byStatus.success / logs.length) * 100;
    }

    res.status(200).json({
      success: true,
      data: { stats }
    });
  } catch (error) {
    console.error('❌ Get Audit Log Statistics Error:', error.message);
    res.status(500).json({
      success: false,
      error: 'Failed to get audit log statistics',
      details: error.message
    });
  }
};

module.exports = {
  // Settings
  getSettings,
  updateSetting,
  bulkUpdateSettings,
  
  // Leave Policy
  createLeavePolicy,
  getLeavePolicies,
  updateLeavePolicy,
  
  // Holiday Calendar
  createHolidayCalendar,
  getHolidayCalendars,
  addHoliday,
  
  // Dashboard Config
  createDashboardConfig,
  getDashboardConfigs,
  updateDashboardConfig,
  
  // Audit Logs
  getAuditLogs,
  getAuditLogStatistics
};