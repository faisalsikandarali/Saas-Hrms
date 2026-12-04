const { prisma, withCompat } = require('../config/prisma');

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

exports.getCurrentSubscription = async (req, res) => {
  try {
    let orgId = req.user?.organization;
    if (!orgId && req.user?.userId) {
      const u = await prisma.user.findUnique({
        where: { id: req.user.userId },
        select: { organizationId: true }
      });
      orgId = u?.organizationId;
    }
    if (!orgId) {
      return res.status(400).json({ success: false, error: 'No organization attached to user' });
    }

    let subscription = await prisma.subscription.findUnique({
      where: { organizationId: orgId },
      include: { organization: { select: { id: true, name: true, code: true, size: true, contact: true } } }
    });

    if (!subscription) {
      subscription = await prisma.subscription.create({
        data: {
          organizationId: orgId,
          plan: 'growth',
          pricePKR: 18000,
          maxEmployees: 200,
          status: 'active',
          features: PLAN_CONFIG.growth.features,
          invoices: [],
          trialEndsAt: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000),
          currentPeriodEnd: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)
        },
        include: { organization: { select: { id: true, name: true, code: true, size: true, contact: true } } }
      });
    }

    const employeeCount = await prisma.employee.count({
      where: { organizationId: orgId, status: { not: 'terminated' } }
    });

    return res.status(200).json({
      success: true,
      subscription: {
        ...withCompat(subscription),
        usedEmployees: employeeCount,
        availableEmployees: Math.max(0, subscription.maxEmployees - employeeCount),
        seatUtilizationRate: ((employeeCount / subscription.maxEmployees) * 100).toFixed(1)
      }
    });
  } catch (error) {
    return res.status(500).json({ success: false, error: error.message });
  }
};

exports.getAllSubscriptions = async (req, res) => {
  try {
    const subscriptions = await prisma.subscription.findMany({
      include: { organization: { select: { id: true, name: true, code: true, contact: true, status: true } } },
      orderBy: { createdAt: 'desc' }
    });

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
      subscriptions: withCompat(subscriptions)
    });
  } catch (error) {
    return res.status(500).json({ success: false, error: error.message });
  }
};

exports.updatePlan = async (req, res) => {
  try {
    const { orgId } = req.params;
    const { plan, billingCycle = 'monthly' } = req.body;

    if (!PLAN_CONFIG[plan]) {
      return res.status(400).json({ success: false, error: 'Invalid plan selected' });
    }

    const config = PLAN_CONFIG[plan];
    const sub = await prisma.subscription.upsert({
      where: { organizationId: orgId },
      update: {
        plan,
        billingCycle,
        pricePKR: config.pricePKR,
        maxEmployees: config.maxEmployees,
        features: config.features,
        status: 'active'
      },
      create: {
        organizationId: orgId,
        plan,
        billingCycle,
        pricePKR: config.pricePKR,
        maxEmployees: config.maxEmployees,
        features: config.features,
        status: 'active',
        invoices: []
      }
    });

    return res.status(200).json({
      success: true,
      message: `Tenant upgraded to ${plan.toUpperCase()} plan!`,
      subscription: withCompat(sub)
    });
  } catch (error) {
    return res.status(500).json({ success: false, error: error.message });
  }
};

exports.updateStatus = async (req, res) => {
  try {
    const { orgId } = req.params;
    const { status } = req.body;

    if (!['active', 'trial', 'past_due', 'suspended', 'cancelled'].includes(status)) {
      return res.status(400).json({ success: false, error: 'Invalid status' });
    }

    const sub = await prisma.subscription.update({
      where: { organizationId: orgId },
      data: { status }
    });

    return res.status(200).json({
      success: true,
      message: `Subscription status updated to '${status}'`,
      subscription: withCompat(sub)
    });
  } catch (error) {
    return res.status(500).json({ success: false, error: error.message });
  }
};

exports.recordInvoice = async (req, res) => {
  try {
    const { orgId } = req.params;
    const { amountPKR, paymentMethod } = req.body;

    const sub = await prisma.subscription.findUnique({ where: { organizationId: orgId } });
    if (!sub) {
      return res.status(404).json({ success: false, error: 'Subscription not found' });
    }

    const invoiceNumber = `INV-${Date.now().toString().slice(-6)}`;
    const existingInvoices = Array.isArray(sub.invoices) ? sub.invoices : [];
    const updatedInvoices = [
      {
        invoiceNumber,
        amountPKR: amountPKR || sub.pricePKR,
        date: new Date(),
        status: 'paid',
        paymentMethod: paymentMethod || 'Direct Bank Wire'
      },
      ...existingInvoices
    ];

    const updatedSub = await prisma.subscription.update({
      where: { organizationId: orgId },
      data: {
        invoices: updatedInvoices,
        currentPeriodEnd: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
        status: 'active'
      }
    });

    return res.status(200).json({
      success: true,
      message: 'Invoice payment recorded successfully',
      invoiceNumber,
      subscription: withCompat(updatedSub)
    });
  } catch (error) {
    return res.status(500).json({ success: false, error: error.message });
  }
};
