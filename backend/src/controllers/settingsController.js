const { prisma, withCompat, getTenantOrg } = require('../config/prisma');

// ============ Settings Management ============

const getSettings = async (req, res) => {
  try {
    const { organization, category, group, status } = req.query;
    const where = {};
    const tenantOrg = getTenantOrg(req);
    if (tenantOrg) where.organizationId = tenantOrg;
    else if (organization) where.organizationId = organization;
    if (category) where.category = category;
    if (group) where.group = group;
    if (status) where.status = status;

    const settingsList = await prisma.settings.findMany({
      where,
      orderBy: [{ group: 'asc' }, { order: 'asc' }]
    });

    const groupedSettings = {};
    settingsList.forEach(setting => {
      if (!groupedSettings[setting.category]) {
        groupedSettings[setting.category] = [];
      }
      groupedSettings[setting.category].push(withCompat(setting));
    });

    res.status(200).json({
      success: true,
      data: {
        settings: withCompat(settingsList),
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

const updateSetting = async (req, res) => {
  try {
    const { organization, category, key } = req.params;
    const { value, label, dataType } = req.body;

    const setting = await prisma.settings.upsert({
      where: {
        organizationId_category_key: {
          organizationId: organization,
          category,
          key
        }
      },
      update: {
        value,
        updatedById: req.user.userId
      },
      create: {
        organizationId: organization,
        category,
        key,
        value,
        label: label || key,
        dataType: dataType || typeof value,
        createdById: req.user.userId,
        updatedById: req.user.userId
      }
    });

    try {
      await prisma.auditLog.create({
        data: {
          organizationId: organization,
          userId: req.user.userId,
          userName: req.user.name || 'Admin',
          userEmail: req.user.email || 'admin@hrms.com',
          action: 'Update Setting',
          module: 'settings',
          subModule: category,
          entityType: 'Settings',
          entityId: setting.id,
          entityName: `${category}.${key}`,
          operation: 'update',
          changes: { after: value }
        }
      });
    } catch (e) {
      // non-critical audit log
    }

    res.status(200).json({
      success: true,
      message: 'Setting updated successfully',
      data: { setting: withCompat(setting) }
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

const bulkUpdateSettings = async (req, res) => {
  try {
    const { organization } = req.params;
    const { settings } = req.body;

    const updatedSettings = [];
    for (const settingData of settings) {
      const { category, key, value, label, dataType } = settingData;
      const setting = await prisma.settings.upsert({
        where: {
          organizationId_category_key: {
            organizationId: organization,
            category,
            key
          }
        },
        update: {
          value,
          updatedById: req.user.userId
        },
        create: {
          organizationId: organization,
          category,
          key,
          value,
          label: label || key,
          dataType: dataType || typeof value,
          createdById: req.user.userId,
          updatedById: req.user.userId
        }
      });
      updatedSettings.push(withCompat(setting));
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

const createLeavePolicy = async (req, res) => {
  try {
    const orgId = getTenantOrg(req) || req.body.organizationId || req.body.organization;
    const {
      name, code, description, leaveType, scope, applicableDepartments,
      applicableEmployees, applicableEmploymentTypes, entitlement, carryForward,
      requestRules, approvalWorkflow, encashment, holidayRules, probationRules,
      status, effectiveFrom, effectiveTo
    } = req.body;

    const policy = await prisma.leavePolicy.create({
      data: {
        organizationId: orgId,
        name: name?.trim(),
        code: (code || `LP-${Date.now().toString(36)}`).toUpperCase().trim(),
        description: description || null,
        leaveType: leaveType || 'annual',
        scope: scope || 'all_employees',
        applicableDepartments: applicableDepartments || [],
        applicableEmployees: applicableEmployees || [],
        applicableEmploymentTypes: applicableEmploymentTypes || [],
        entitlement: entitlement || {},
        carryForward: carryForward || {},
        requestRules: requestRules || {},
        approvalWorkflow: approvalWorkflow || {},
        encashment: encashment || {},
        holidayRules: holidayRules || {},
        probationRules: probationRules || {},
        status: status || 'active',
        effectiveFrom: effectiveFrom ? new Date(effectiveFrom) : null,
        effectiveTo: effectiveTo ? new Date(effectiveTo) : null,
        createdById: req.user.userId
      },
      include: { organization: { select: { id: true, name: true } } }
    });

    res.status(201).json({
      success: true,
      message: 'Leave policy created successfully',
      data: { policy: withCompat(policy) }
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

const getLeavePolicies = async (req, res) => {
  try {
    const { organization, leaveType, status, page = 1, limit = 10 } = req.query;
    const pageNum = parseInt(page) || 1;
    const limitNum = parseInt(limit) || 10;

    const where = {};
    const tenantOrg = getTenantOrg(req);
    if (tenantOrg) where.organizationId = tenantOrg;
    else if (organization) where.organizationId = organization;
    if (leaveType) where.leaveType = leaveType;
    if (status) where.status = status;

    const [policies, total] = await Promise.all([
      prisma.leavePolicy.findMany({
        where,
        include: { organization: { select: { id: true, name: true } } },
        orderBy: { createdAt: 'desc' },
        take: limitNum,
        skip: (pageNum - 1) * limitNum
      }),
      prisma.leavePolicy.count({ where })
    ]);

    res.status(200).json({
      success: true,
      data: {
        policies: withCompat(policies),
        pagination: {
          page: pageNum,
          limit: limitNum,
          total,
          pages: Math.ceil(total / limitNum)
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

const updateLeavePolicy = async (req, res) => {
  try {
    const allowed = [
      'name', 'code', 'description', 'leaveType', 'scope', 'applicableDepartments',
      'applicableEmployees', 'applicableEmploymentTypes', 'entitlement', 'carryForward',
      'requestRules', 'approvalWorkflow', 'encashment', 'holidayRules', 'probationRules', 'status'
    ];
    const data = { updatedById: req.user.userId };
    for (const k of allowed) {
      if (req.body[k] !== undefined) data[k] = req.body[k];
    }

    const policy = await prisma.leavePolicy.update({
      where: { id: req.params.id },
      data
    });

    res.status(200).json({
      success: true,
      message: 'Leave policy updated successfully',
      data: { policy: withCompat(policy) }
    });
  } catch (error) {
    if (error.code === 'P2025') {
      return res.status(404).json({ success: false, error: 'Leave policy not found' });
    }
    console.error('❌ Update Leave Policy Error:', error.message);
    res.status(500).json({
      success: false,
      error: 'Failed to update leave policy',
      details: error.message
    });
  }
};

// ============ Holiday Calendar Management ============

const createHolidayCalendar = async (req, res) => {
  try {
    const orgId = getTenantOrg(req) || req.body.organizationId || req.body.organization;
    const { name, calendarCode, description, year, holidays, scope, applicableBranches, applicableDepartments, applicableTeams, workingDays, settings, status } = req.body;

    const calendar = await prisma.holidayCalendar.create({
      data: {
        organizationId: orgId,
        name: name?.trim(),
        calendarCode: (calendarCode || `HC-${Date.now().toString(36)}`).toUpperCase().trim(),
        description: description || null,
        year: parseInt(year) || new Date().getFullYear(),
        holidays: holidays || [],
        scope: scope || 'all_employees',
        applicableBranches: applicableBranches || [],
        applicableDepartments: applicableDepartments || [],
        applicableTeams: applicableTeams || [],
        workingDays: workingDays || {},
        settings: settings || {},
        status: status || 'active',
        createdById: req.user.userId
      },
      include: { organization: { select: { id: true, name: true } } }
    });

    res.status(201).json({
      success: true,
      message: 'Holiday calendar created successfully',
      data: { calendar: withCompat(calendar) }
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

const getHolidayCalendars = async (req, res) => {
  try {
    const { organization, year, status, page = 1, limit = 10 } = req.query;
    const pageNum = parseInt(page) || 1;
    const limitNum = parseInt(limit) || 10;

    const where = {};
    const tenantOrg = getTenantOrg(req);
    if (tenantOrg) where.organizationId = tenantOrg;
    else if (organization) where.organizationId = organization;
    if (year) where.year = parseInt(year);
    if (status) where.status = status;

    const [calendars, total] = await Promise.all([
      prisma.holidayCalendar.findMany({
        where,
        include: { organization: { select: { id: true, name: true } } },
        orderBy: { year: 'desc' },
        take: limitNum,
        skip: (pageNum - 1) * limitNum
      }),
      prisma.holidayCalendar.count({ where })
    ]);

    res.status(200).json({
      success: true,
      data: {
        calendars: withCompat(calendars),
        pagination: {
          page: pageNum,
          limit: limitNum,
          total,
          pages: Math.ceil(total / limitNum)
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

const addHoliday = async (req, res) => {
  try {
    const calendar = await prisma.holidayCalendar.findUnique({ where: { id: req.params.id } });
    if (!calendar) {
      return res.status(404).json({ success: false, error: 'Holiday calendar not found' });
    }

    const existing = Array.isArray(calendar.holidays) ? calendar.holidays : [];
    const updated = await prisma.holidayCalendar.update({
      where: { id: calendar.id },
      data: {
        holidays: [...existing, { ...req.body, id: Date.now().toString(36) }]
      }
    });

    res.status(200).json({
      success: true,
      message: 'Holiday added successfully',
      data: { calendar: withCompat(updated) }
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

const createDashboardConfig = async (req, res) => {
  try {
    const orgId = getTenantOrg(req) || req.body.organizationId || req.body.organization;
    const { user, userId, role, name, configCode, description, dashboardType, isDefault, layout, widgets, theme, status } = req.body;

    const config = await prisma.dashboardConfig.create({
      data: {
        organizationId: orgId,
        userId: userId || user || null,
        role: role || null,
        name: name?.trim(),
        configCode: (configCode || `DC-${Date.now().toString(36)}`).toUpperCase().trim(),
        description: description || null,
        dashboardType: dashboardType || 'default',
        isDefault: Boolean(isDefault),
        layout: layout || {},
        widgets: widgets || [],
        theme: theme || {},
        status: status || 'active',
        createdById: req.user.userId
      },
      include: { organization: { select: { id: true, name: true } } }
    });

    res.status(201).json({
      success: true,
      message: 'Dashboard configuration created successfully',
      data: { config: withCompat(config) }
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

const getDashboardConfigs = async (req, res) => {
  try {
    const { organization, user, role, status, page = 1, limit = 10 } = req.query;
    const pageNum = parseInt(page) || 1;
    const limitNum = parseInt(limit) || 10;

    const where = {};
    const tenantOrg = getTenantOrg(req);
    if (tenantOrg) where.organizationId = tenantOrg;
    else if (organization) where.organizationId = organization;
    if (user) where.userId = user;
    if (role) where.role = role;
    if (status) where.status = status;

    const [configs, total] = await Promise.all([
      prisma.dashboardConfig.findMany({
        where,
        include: { organization: { select: { id: true, name: true } } },
        orderBy: { createdAt: 'desc' },
        take: limitNum,
        skip: (pageNum - 1) * limitNum
      }),
      prisma.dashboardConfig.count({ where })
    ]);

    res.status(200).json({
      success: true,
      data: {
        configs: withCompat(configs),
        pagination: {
          page: pageNum,
          limit: limitNum,
          total,
          pages: Math.ceil(total / limitNum)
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

const updateDashboardConfig = async (req, res) => {
  try {
    const allowed = ['name', 'configCode', 'description', 'dashboardType', 'isDefault', 'layout', 'widgets', 'theme', 'status', 'role'];
    const data = { updatedById: req.user.userId };
    for (const k of allowed) {
      if (req.body[k] !== undefined) data[k] = req.body[k];
    }

    const config = await prisma.dashboardConfig.update({
      where: { id: req.params.id },
      data
    });

    res.status(200).json({
      success: true,
      message: 'Dashboard configuration updated successfully',
      data: { config: withCompat(config) }
    });
  } catch (error) {
    if (error.code === 'P2025') {
      return res.status(404).json({ success: false, error: 'Dashboard configuration not found' });
    }
    console.error('❌ Update Dashboard Config Error:', error.message);
    res.status(500).json({
      success: false,
      error: 'Failed to update dashboard configuration',
      details: error.message
    });
  }
};

// ============ Audit Log Management ============

const getAuditLogs = async (req, res) => {
  try {
    const { organization, user, module, operation, startDate, endDate, page = 1, limit = 50 } = req.query;
    const pageNum = parseInt(page) || 1;
    const limitNum = parseInt(limit) || 50;

    const where = {};
    const tenantOrg = getTenantOrg(req);
    if (tenantOrg) where.organizationId = tenantOrg;
    else if (organization) where.organizationId = organization;
    if (user) where.userId = user;
    if (module) where.module = module;
    if (operation) where.operation = operation;
    if (startDate || endDate) {
      where.createdAt = {};
      if (startDate) where.createdAt.gte = new Date(startDate);
      if (endDate) where.createdAt.lte = new Date(endDate);
    }

    const [logs, total] = await Promise.all([
      prisma.auditLog.findMany({
        where,
        include: { user: { select: { id: true, name: true, email: true } } },
        orderBy: { createdAt: 'desc' },
        take: limitNum,
        skip: (pageNum - 1) * limitNum
      }),
      prisma.auditLog.count({ where })
    ]);

    const compatLogs = withCompat(logs);
    res.status(200).json({
      success: true,
      data: {
        logs: compatLogs,
        auditLogs: compatLogs,
        pagination: {
          page: pageNum,
          limit: limitNum,
          total,
          pages: Math.ceil(total / limitNum)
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

const getAuditLogStatistics = async (req, res) => {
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

    const logs = await prisma.auditLog.findMany({ where });

    const stats = {
      totalLogs: logs.length,
      byModule: {},
      byOperation: {},
      byStatus: { success: logs.length },
      bySeverity: { low: logs.length },
      successRate: logs.length > 0 ? 100 : 0
    };

    logs.forEach(log => {
      stats.byModule[log.module] = (stats.byModule[log.module] || 0) + 1;
      stats.byOperation[log.operation] = (stats.byOperation[log.operation] || 0) + 1;
    });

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
  getSettings,
  updateSetting,
  bulkUpdateSettings,
  createLeavePolicy,
  getLeavePolicies,
  updateLeavePolicy,
  createHolidayCalendar,
  getHolidayCalendars,
  addHoliday,
  createDashboardConfig,
  getDashboardConfigs,
  updateDashboardConfig,
  getAuditLogs,
  getAuditLogStatistics
};
