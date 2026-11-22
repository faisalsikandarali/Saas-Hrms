const Subscription = require('../models/Subscription');
const Organization = require('../models/Organization');
const Employee = require('../models/Employee');
const User = require('../models/User');

const PLAN_CONFIG = {
  starter: {
    pricePKR: 8000,
    maxEmployees: 50,
    features: {
      faceBiometrics: true,
      dualRateOvertime: false,
      payrollEngine: true,
      kpiPerformance: true,
      multiBranch: false,
      auditLogs: false,
      aiCopilot: true
    }
  },
  growth: {
    pricePKR: 18000,
    maxEmployees: 200,
    features: {
      faceBiometrics: true,
      dualRateOvertime: true,
      payrollEngine: true,
      kpiPerformance: true,
      multiBranch: true,
      auditLogs: true,
      aiCopilot: true
    }
  },
  enterprise: {
    pricePKR: 35000,
    maxEmployees: 1000,
    features: {
      faceBiometrics: true,
      dualRateOvertime: true,
      payrollEngine: true,
      kpiPerformance: true,
      multiBranch: true,
      auditLogs: true,
      aiCopilot: true
    }
  }
};

/**
 * 1. Get Current Tenant Subscription
 * Endpoint: GET /api/subscription/current
 */
exports.getCurrentSubscription = async (req, res) => {
  try {
    let orgId = req.user?.organization;
    if (!orgId && req.user?.userId) {
      const u = await User.findById(req.user.userId).select('organization');
      orgId = u?.organization;
    }
    if (!orgId) {
      return res.status(400).json({ success: false, error: 'No organization attached to user' });
    }

    let subscription = await Subscription.findOne({ organization: orgId }).populate('organization', 'name code size contact');
    
    // Auto-create default trial subscription if not yet initialized
    if (!subscription) {
      subscription = new Subscription({
        organization: orgId,
        plan: 'growth',
        pricePKR: 18000,
        maxEmployees: 200,
        status: 'active'
      });
      await subscription.save();
    }

    const employeeCount = await Employee.countDocuments({ organization: orgId, status: { $ne: 'terminated' } });

    return res.status(200).json({
      success: true,
      subscription: {
        ...subscription.toObject(),
        usedEmployees: employeeCount,
        availableEmployees: Math.max(0, subscription.maxEmployees - employeeCount),
        seatUtilizationRate: ((employeeCount / subscription.maxEmployees) * 100).toFixed(1)
      }
    });
  } catch (error) {
    return res.status(500).json({ success: false, error: error.message });
  }
};

/**
 * 2. Get All Subscriptions & MRR Telemetry (SuperAdmin)
 * Endpoint: GET /api/subscription/all
 */
exports.getAllSubscriptions = async (req, res) => {
  try {
    const subscriptions = await Subscription.find()
      .populate('organization', 'name code contact status')
      .sort({ createdAt: -1 });

    const totalTenants = subscriptions.length;
    const activeTenants = subscriptions.filter(s => s.status === 'active' || s.status === 'trial').length;
    const totalMRR = subscriptions
      .filter(s => s.status === 'active')
      .reduce((sum, s) => sum + (s.pricePKR || 0), 0);

    const totalSeatsAllocated = subscriptions.reduce((sum, s) => sum + (s.maxEmployees || 0), 0);

    return res.status(200).json({
      success: true,
      telemetry: {
        totalTenants,
        activeTenants,
        totalMRR,
        totalSeatsAllocated,
        currency: 'PKR'
      },
      subscriptions
    });
  } catch (error) {
    return res.status(500).json({ success: false, error: error.message });
  }
};

/**
 * 3. Update / Upgrade Tenant Subscription Plan
 * Endpoint: PATCH /api/subscription/:orgId/plan
 */
exports.updatePlan = async (req, res) => {
  try {
    const { orgId } = req.params;
    const { plan, billingCycle = 'monthly' } = req.body;

    if (!PLAN_CONFIG[plan]) {
      return res.status(400).json({ success: false, error: 'Invalid plan selected' });
    }

    const config = PLAN_CONFIG[plan];
    const update = {
      plan,
      billingCycle,
      pricePKR: config.pricePKR,
      maxEmployees: config.maxEmployees,
      features: config.features,
      status: 'active'
    };

    const sub = await Subscription.findOneAndUpdate(
      { organization: orgId },
      { $set: update },
      { new: true, upsert: true }
    );

    return res.status(200).json({
      success: true,
      message: `Tenant upgraded to ${plan.toUpperCase()} plan!`,
      subscription: sub
    });
  } catch (error) {
    return res.status(500).json({ success: false, error: error.message });
  }
};

/**
 * 4. Suspend / Activate Tenant Subscription Status
 * Endpoint: PATCH /api/subscription/:orgId/status
 */
exports.updateStatus = async (req, res) => {
  try {
    const { orgId } = req.params;
    const { status } = req.body;

    if (!['active', 'trial', 'past_due', 'suspended', 'cancelled'].includes(status)) {
      return res.status(400).json({ success: false, error: 'Invalid status' });
    }

    const sub = await Subscription.findOneAndUpdate(
      { organization: orgId },
      { $set: { status } },
      { new: true }
    );

    return res.status(200).json({
      success: true,
      message: `Subscription status updated to '${status}'`,
      subscription: sub
    });
  } catch (error) {
    return res.status(500).json({ success: false, error: error.message });
  }
};

/**
 * 5. Record Invoice / Payment
 * Endpoint: POST /api/subscription/:orgId/invoice
 */
exports.recordInvoice = async (req, res) => {
  try {
    const { orgId } = req.params;
    const { amountPKR, paymentMethod } = req.body;

    const sub = await Subscription.findOne({ organization: orgId });
    if (!sub) {
      return res.status(404).json({ success: false, error: 'Subscription not found' });
    }

    const invoiceNumber = `INV-${Date.now().toString().slice(-6)}`;
    sub.invoices.unshift({
      invoiceNumber,
      amountPKR: amountPKR || sub.pricePKR,
      date: new Date(),
      status: 'paid',
      paymentMethod: paymentMethod || 'Direct Bank Wire'
    });

    // Extend billing period by 30 days
    sub.currentPeriodEnd = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
    sub.status = 'active';
    await sub.save();

    return res.status(200).json({
      success: true,
      message: 'Invoice payment recorded successfully',
      invoiceNumber,
      subscription: sub
    });
  } catch (error) {
    return res.status(500).json({ success: false, error: error.message });
  }
};
