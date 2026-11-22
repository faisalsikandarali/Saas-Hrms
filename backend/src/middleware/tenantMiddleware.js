const Subscription = require('../models/Subscription');
const Employee = require('../models/Employee');
const User = require('../models/User');

/**
 * 1. Enforce Multi-Tenant Data Isolation
 * Injects tenantFilter: { organization: user.organization } for non-superadmin users
 */
const enforceTenantIsolation = async (req, res, next) => {
  // super_admin has global platform-wide access
  if (req.user && req.user.role === 'super_admin') {
    req.tenantFilter = {};
    return next();
  }

  // Tenant users must have an organization bound to their session
  if (!req.user?.organization && req.user?.userId) {
    const u = await User.findById(req.user.userId).select('organization');
    if (u?.organization) {
      req.user.organization = u.organization;
    }
  }

  if (!req.user || !req.user.organization) {
    return res.status(403).json({
      success: false,
      error: 'Tenant context missing. Your account must belong to an active organization.'
    });
  }

  // Strictly enforce tenant isolation filter
  req.tenantFilter = { organization: req.user.organization };

  // If request has body, guarantee organization belongs to current tenant
  if (req.body && typeof req.body === 'object') {
    req.body.organization = req.user.organization;
  }

  next();
};

/**
 * 2. Subscription License & Feature Guard
 * Checks whether tenant's subscription is active and feature is enabled
 */
const checkSubscriptionStatus = async (req, res, next) => {
  if (req.user && req.user.role === 'super_admin') {
    return next();
  }

  if (!req.user?.organization && req.user?.userId) {
    const u = await User.findById(req.user.userId).select('organization');
    if (u?.organization) {
      req.user.organization = u.organization;
    }
  }

  if (!req.user?.organization) {
    return next();
  }

  try {
    const subscription = await Subscription.findOne({ organization: req.user.organization });
    
    // If no subscription record found, allow default grace period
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

    // Attach subscription details for downstream controllers
    req.subscription = subscription;
    next();
  } catch (err) {
    console.error('Subscription Check Error:', err);
    next(); // Fall through gracefully rather than blocking
  }
};

/**
 * 3. Employee Seat Limit Guard
 * Prevents adding employees beyond subscribed capacity
 */
const checkSeatLimit = async (req, res, next) => {
  if (req.user && req.user.role === 'super_admin') {
    return next();
  }

  if (!req.user?.organization) {
    return next();
  }

  try {
    const subscription = await Subscription.findOne({ organization: req.user.organization });
    if (!subscription) return next();

    const currentCount = await Employee.countDocuments({ 
      organization: req.user.organization,
      status: { $ne: 'terminated' }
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
