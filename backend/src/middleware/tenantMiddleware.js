const { prisma } = require('../config/prisma');

/**
 * 1. Enforce Multi-Tenant Data Isolation
 * Injects tenantFilter: { organizationId: user.organization } for non-superadmin users
 */
const enforceTenantIsolation = async (req, res, next) => {
  if (req.user && req.user.role === 'super_admin') {
    req.tenantFilter = {};
    return next();
  }

  if (!req.user?.organization && req.user?.userId) {
    const u = await prisma.user.findUnique({
      where: { id: req.user.userId },
      select: { organizationId: true }
    });
    if (u?.organizationId) {
      req.user.organization = u.organizationId;
    }
  }

  if (!req.user || !req.user.organization) {
    return res.status(403).json({
      success: false,
      error: 'Tenant context missing. Your account must belong to an active organization.'
    });
  }

  req.tenantFilter = { organizationId: req.user.organization };

  if (req.body && typeof req.body === 'object') {
    req.body.organization = req.user.organization;
  }

  next();
};

/**
 * 2. Subscription License & Feature Guard
 */
const checkSubscriptionStatus = async (req, res, next) => {
  if (req.user && req.user.role === 'super_admin') {
    return next();
  }

  if (!req.user?.organization && req.user?.userId) {
    const u = await prisma.user.findUnique({
      where: { id: req.user.userId },
      select: { organizationId: true }
    });
    if (u?.organizationId) {
      req.user.organization = u.organizationId;
    }
  }

  if (!req.user?.organization) {
    return next();
  }

  try {
    const subscription = await prisma.subscription.findUnique({
      where: { organizationId: req.user.organization }
    });

    if (!subscription) {
      return next();
    }

    if (subscription.status === 'suspended') {
      return res.status(403).json({
        success: false,
        error: 'Subscription Suspended: Your company HRMS license is temporarily suspended. Please contact sales/support.'
      });
    }

    if (subscription.status === 'cancelled') {
      return res.status(403).json({
        success: false,
        error: 'Subscription Inactive: Your company subscription has expired or been cancelled.'
      });
    }

    req.subscription = subscription;
    next();
  } catch (err) {
    console.error('Subscription Check Error:', err);
    next();
  }
};

/**
 * 3. Employee Seat Limit Guard
 */
const checkSeatLimit = async (req, res, next) => {
  if (req.user && req.user.role === 'super_admin') {
    return next();
  }

  if (!req.user?.organization) {
    return next();
  }

  try {
    const subscription = await prisma.subscription.findUnique({
      where: { organizationId: req.user.organization }
    });
    if (!subscription) return next();

    const currentCount = await prisma.employee.count({
      where: {
        organizationId: req.user.organization,
        status: { not: 'terminated' }
      }
    });

    if (currentCount >= subscription.maxEmployees) {
      return res.status(400).json({
        success: false,
        error: `Subscription Limit Reached: Your plan allows a maximum of ${subscription.maxEmployees} active employee seats. Current count is ${currentCount}. Please upgrade your subscription package.`
      });
    }

    next();
  } catch (err) {
    next();
  }
};

module.exports = {
  enforceTenantIsolation,
  checkSubscriptionStatus,
  checkSeatLimit
};
