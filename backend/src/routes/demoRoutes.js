const express = require('express');
const router = express.Router();
const crypto = require('crypto');
const DemoRequest = require('../models/DemoRequest');
const Organization = require('../models/Organization');
const Branch = require('../models/Branch');
const Department = require('../models/Department');
const Shift = require('../models/Shift');
const User = require('../models/User');
const Subscription = require('../models/Subscription');
const { authenticate, authorize } = require('../middleware/authMiddleware');

/**
 * 1. POST /api/demo/request
 * Public endpoint for booking a SaaS product demo
 */
router.post('/request', async (req, res) => {
  try {
    const { 
      name, 
      email, 
      company, 
      phone, 
      employeeCount, 
      selectedModules = [], 
      preferredDate, 
      preferredTime, 
      notes,
      plan
    } = req.body;

    if (!name || !email || !company || !phone) {
      return res.status(400).json({
        success: false,
        error: "Name, email, company, and phone are required to schedule a demo."
      });
    }

    const demo = new DemoRequest({
      name: name.trim(),
      email: email.trim().toLowerCase(),
      company: company.trim(),
      phone: phone.trim(),
      employeeCount: employeeCount || '51-200',
      selectedModules: Array.isArray(selectedModules) ? selectedModules : [],
      preferredDate: preferredDate ? new Date(preferredDate) : undefined,
      preferredTime: preferredTime || '11:00 AM',
      notes,
      plan: plan || 'growth'
    });

    await demo.save();

    console.log(`[DemoRequest] New SaaS Lead registered: ${company} (${name} - ${email})`);

    return res.status(201).json({
      success: true,
      message: "Your demo request has been successfully scheduled! Our sales team will reach out within 24 hours.",
      demoId: demo._id,
      lead: demo
    });
  } catch (error) {
    console.error("❌ Demo Request Error:", error);
    return res.status(500).json({
      success: false,
      error: "Could not schedule demo. Please try again or contact sales directly.",
      details: error.message
    });
  }
});

/**
 * 2. GET /api/demo/requests
 * SuperAdmin / Sales CRM: Get all demo requests & leads
 */
router.get('/requests', authenticate, authorize('super_admin', 'sales_agent'), async (req, res) => {
  try {
    const { status, search } = req.query;
    const query = {};
    if (status && status !== 'all') {
      query.status = status;
    }
    if (search) {
      query.$or = [
        { company: { $regex: search, $options: 'i' } },
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } }
      ];
    }

    const list = await DemoRequest.find(query)
      .populate('tenantCreated', 'name code')
      .populate('adminUserCreated', 'name email')
      .sort({ createdAt: -1 })
      .limit(100);

    const stats = {
      total: await DemoRequest.countDocuments(),
      new: await DemoRequest.countDocuments({ status: 'new' }),
      contacted: await DemoRequest.countDocuments({ status: 'contacted' }),
      scheduled: await DemoRequest.countDocuments({ status: 'demo_scheduled' }),
      closedWon: await DemoRequest.countDocuments({ status: 'closed_won' }),
      closedLost: await DemoRequest.countDocuments({ status: 'closed_lost' })
    };

    return res.status(200).json({ 
      success: true, 
      count: list.length, 
      stats,
      data: list 
    });
  } catch (error) {
    return res.status(500).json({ success: false, error: error.message });
  }
});

/**
 * 3. PATCH /api/demo/requests/:id/status
 * Update lead status & internal notes (accessible by sales_agent and super_admin)
 */
router.patch('/requests/:id/status', authenticate, authorize('super_admin', 'sales_agent'), async (req, res) => {
  try {
    const { status, internalNotes } = req.body;
    const update = {};
    if (status) update.status = status;
    if (internalNotes !== undefined) update.internalNotes = internalNotes;

    const lead = await DemoRequest.findByIdAndUpdate(
      req.params.id,
      { $set: update },
      { new: true }
    );

    if (!lead) {
      return res.status(404).json({ success: false, error: "Demo lead not found" });
    }

    return res.status(200).json({
      success: true,
      message: "Lead status updated successfully",
      lead
    });
  } catch (error) {
    return res.status(500).json({ success: false, error: error.message });
  }
});

/**
 * 4. DELETE /api/demo/requests/:id
 * Delete lead (strictly super_admin)
 */
router.delete('/requests/:id', authenticate, authorize('super_admin'), async (req, res) => {
  try {
    const lead = await DemoRequest.findByIdAndDelete(req.params.id);
    if (!lead) {
      return res.status(404).json({ success: false, error: "Demo lead not found" });
    }
    return res.status(200).json({ success: true, message: "Lead removed" });
  } catch (error) {
    return res.status(500).json({ success: false, error: error.message });
  }
});

/**
 * 5. POST /api/demo/provision-tenant
 * 1-Click Multi-Tenant Provisioner (Strictly super_admin only):
 * Sales cannot execute this; sales marks lead won and hands over to super_admin.
 */
router.post('/provision-tenant', authenticate, authorize('super_admin'), async (req, res) => {
  try {
    const {
      leadId,
      companyName,
      adminName,
      adminEmail,
      adminPassword = 'Password123!',
      phone,
      plan = 'growth',
      industry = 'Technology',
      city = 'Lahore'
    } = req.body;

    if (!companyName || !adminEmail) {
      return res.status(400).json({
        success: false,
        error: "Company Name and Admin Email are required for tenant provisioning."
      });
    }

    const cleanEmail = adminEmail.trim().toLowerCase();

    // Check if user email already exists
    const existingUser = await User.findOne({ email: cleanEmail });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        error: `User with email '${cleanEmail}' already exists. Please provide a unique company admin email.`
      });
    }

    // Generate unique organization code
    const rawCode = companyName.replace(/[^A-Za-z0-9]/g, '').substring(0, 5).toUpperCase() || 'TEN';
    const randSuffix = crypto.randomBytes(2).toString('hex').toUpperCase();
    const orgCode = `${rawCode}-${randSuffix}`;

    // 1. Create Organization
    const organization = new Organization({
      name: companyName.trim(),
      code: orgCode,
      legalName: companyName.trim(),
      industry: industry || 'Software / Enterprise',
      size: plan === 'enterprise' ? '201-500' : plan === 'growth' ? '51-200' : '11-50',
      description: `Active B2B SaaS Tenant (${plan.toUpperCase()} Plan)`,
      contact: {
        email: cleanEmail,
        phone: phone || '+92 300 0000000',
        website: `https://${rawCode.toLowerCase()}.com`
      },
      address: {
        street: 'HQ Business Center',
        city: city || 'Lahore',
        state: 'Punjab',
        country: 'Pakistan',
        zipCode: '54000'
      },
      status: 'active'
    });
    await organization.save();

    // 2. Create Default HQ Branch
    const branch = new Branch({
      name: `${companyName} Head Office`,
      code: `HQ-${randSuffix}`,
      organization: organization._id,
      contact: {
        email: cleanEmail,
        phone: phone || '+92 300 0000000'
      },
      address: {
        street: 'Suite 101, Business Boulevard',
        city: city || 'Lahore',
        state: 'Punjab',
        country: 'Pakistan',
        zipCode: '54000'
      },
      isMainBranch: true,
      status: 'active'
    });
    await branch.save();

    // 3. Create Default General / Operations Department
    const department = new Department({
      name: 'Operations & Management',
      code: `OPS-${randSuffix}`,
      organization: organization._id,
      branch: branch._id,
      contact: {
        email: cleanEmail,
        phone: phone || '+92 300 0000000'
      },
      status: 'active'
    });
    await department.save();

    // 4. Create Default Shift (09:00 - 18:00 with 15-min grace period)
    const shift = new Shift({
      name: 'Standard General Shift',
      code: `GEN-${randSuffix}`,
      description: 'Standard 9-hour corporate schedule with 15 minutes grace period',
      organization: organization._id,
      startTime: '09:00',
      endTime: '18:00',
      workingHours: 8,
      gracePeriod: 15,
      breakDuration: 60,
      workDays: ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'],
      status: 'active'
    });
    await shift.save();

    // 5. Create Company Super Admin User (Role: company_admin)
    const adminUser = new User({
      name: adminName ? adminName.trim() : `${companyName} Admin`,
      email: cleanEmail,
      password: adminPassword,
      role: 'company_admin',
      organization: organization._id,
      department: department._id,
      isActive: true
    });
    await adminUser.save();

    // 6. Create Active Subscription License
    const priceMap = { starter: 8000, growth: 18000, enterprise: 35000 };
    const seatMap = { starter: 50, growth: 200, enterprise: 1000 };
    const subscription = new Subscription({
      organization: organization._id,
      plan: plan || 'growth',
      pricePKR: priceMap[plan] || 18000,
      maxEmployees: seatMap[plan] || 200,
      status: 'active'
    });
    await subscription.save();

    // 7. Update Demo Lead if initiated from CRM
    if (leadId) {
      await DemoRequest.findByIdAndUpdate(leadId, {
        $set: {
          status: 'closed_won',
          tenantCreated: organization._id,
          adminUserCreated: adminUser._id
        }
      });
    }

    console.log(`[Provisioner] ✅ Tenant initialized: ${organization.name} (${organization.code}) Admin: ${cleanEmail}`);

    return res.status(201).json({
      success: true,
      message: `Tenant '${organization.name}' provisioned successfully!`,
      tenant: {
        organizationId: organization._id,
        name: organization.name,
        code: organization.code,
        plan: plan.toUpperCase(),
        branch: branch.name,
        shift: shift.name
      },
      credentials: {
        adminName: adminUser.name,
        email: cleanEmail,
        temporaryPassword: adminPassword,
        role: adminUser.role,
        loginUrl: '/login'
      }
    });

  } catch (error) {
    console.error("❌ Provision Tenant Error:", error);
    return res.status(500).json({
      success: false,
      error: "Tenant provisioning failed",
      details: error.message
    });
  }
});

module.exports = router;
