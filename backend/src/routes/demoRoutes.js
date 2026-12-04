const express = require('express');
const router = express.Router();
const crypto = require('crypto');
const bcrypt = require('bcryptjs');
const { prisma, withCompat } = require('../config/prisma');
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
        error: 'Name, email, company, and phone are required to schedule a demo.'
      });
    }

    const demo = await prisma.demoRequest.create({
      data: {
        name: name.trim(),
        email: email.trim().toLowerCase(),
        company: company.trim(),
        phone: phone.trim(),
        employeeCount: employeeCount || '51-200',
        selectedModules: Array.isArray(selectedModules) ? selectedModules : [],
        preferredDate: preferredDate ? new Date(preferredDate) : null,
        preferredTime: preferredTime || '11:00 AM',
        notes: notes || null,
        plan: plan || 'growth'
      }
    });

    console.log(`[DemoRequest] New SaaS Lead registered (MySQL): ${company} (${name} - ${email})`);

    return res.status(201).json({
      success: true,
      message: 'Your demo request has been successfully scheduled! Our sales team will reach out within 24 hours.',
      demoId: demo.id,
      lead: withCompat(demo)
    });
  } catch (error) {
    console.error('❌ Demo Request Error:', error);
    return res.status(500).json({
      success: false,
      error: 'Could not schedule demo. Please try again or contact sales directly.',
      details: error.message
    });
  }
});

/**
 * 2. GET /api/demo/requests
 */
router.get('/requests', authenticate, authorize('super_admin', 'sales_agent'), async (req, res) => {
  try {
    const { status, search } = req.query;
    const where = {};
    if (status && status !== 'all') {
      where.status = status;
    }
    if (search) {
      where.OR = [
        { company: { contains: search } },
        { name: { contains: search } },
        { email: { contains: search } }
      ];
    }

    const [list, total, countNew, contacted, scheduled, closedWon, closedLost] = await Promise.all([
      prisma.demoRequest.findMany({
        where,
        include: {
          tenantCreated: { select: { id: true, name: true, code: true } },
          adminUserCreated: { select: { id: true, name: true, email: true } }
        },
        orderBy: { createdAt: 'desc' },
        take: 100
      }),
      prisma.demoRequest.count(),
      prisma.demoRequest.count({ where: { status: 'new' } }),
      prisma.demoRequest.count({ where: { status: 'contacted' } }),
      prisma.demoRequest.count({ where: { status: 'demo_scheduled' } }),
      prisma.demoRequest.count({ where: { status: 'closed_won' } }),
      prisma.demoRequest.count({ where: { status: 'closed_lost' } })
    ]);

    return res.status(200).json({
      success: true,
      count: list.length,
      stats: { total, new: countNew, contacted, scheduled, closedWon, closedLost },
      data: withCompat(list)
    });
  } catch (error) {
    return res.status(500).json({ success: false, error: error.message });
  }
});

/**
 * 3. PATCH /api/demo/requests/:id/status
 */
router.patch('/requests/:id/status', authenticate, authorize('super_admin', 'sales_agent'), async (req, res) => {
  try {
    const { status, internalNotes } = req.body;
    const update = {};
    if (status) update.status = status;
    if (internalNotes !== undefined) update.internalNotes = internalNotes;

    const lead = await prisma.demoRequest.update({
      where: { id: req.params.id },
      data: update
    });

    return res.status(200).json({
      success: true,
      message: 'Lead status updated successfully',
      lead: withCompat(lead)
    });
  } catch (error) {
    if (error.code === 'P2025') {
      return res.status(404).json({ success: false, error: 'Demo lead not found' });
    }
    return res.status(500).json({ success: false, error: error.message });
  }
});

/**
 * 4. DELETE /api/demo/requests/:id
 */
router.delete('/requests/:id', authenticate, authorize('super_admin'), async (req, res) => {
  try {
    await prisma.demoRequest.delete({ where: { id: req.params.id } });
    return res.status(200).json({ success: true, message: 'Lead removed' });
  } catch (error) {
    if (error.code === 'P2025') {
      return res.status(404).json({ success: false, error: 'Demo lead not found' });
    }
    return res.status(500).json({ success: false, error: error.message });
  }
});

/**
 * 5. POST /api/demo/provision-tenant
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
        error: 'Company Name and Admin Email are required for tenant provisioning.'
      });
    }

    const cleanEmail = adminEmail.trim().toLowerCase();

    const existingUser = await prisma.user.findUnique({ where: { email: cleanEmail } });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        error: `User with email '${cleanEmail}' already exists. Please provide a unique company admin email.`
      });
    }

    const rawCode = companyName.replace(/[^A-Za-z0-9]/g, '').substring(0, 5).toUpperCase() || 'TEN';
    const randSuffix = crypto.randomBytes(2).toString('hex').toUpperCase();
    const orgCode = `${rawCode}-${randSuffix}`;

    const hashedPassword = await bcrypt.hash(adminPassword, await bcrypt.genSalt(10));
    const priceMap = { starter: 8000, growth: 18000, enterprise: 35000 };
    const seatMap = { starter: 50, growth: 200, enterprise: 1000 };

    const provisioned = await prisma.$transaction(async (tx) => {
      const organization = await tx.organization.create({
        data: {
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
        }
      });

      const branch = await tx.branch.create({
        data: {
          name: `${companyName} Head Office`,
          code: `HQ-${randSuffix}`,
          organizationId: organization.id,
          contact: { email: cleanEmail, phone: phone || '+92 300 0000000' },
          address: {
            street: 'Suite 101, Business Boulevard',
            city: city || 'Lahore',
            state: 'Punjab',
            country: 'Pakistan',
            zipCode: '54000'
          },
          headBranch: true,
          status: 'active'
        }
      });

      const department = await tx.department.create({
        data: {
          name: 'Operations & Management',
          code: `OPS-${randSuffix}`,
          organizationId: organization.id,
          branchId: branch.id,
          contact: { email: cleanEmail, phone: phone || '+92 300 0000000' },
          status: 'active'
        }
      });

      const shift = await tx.shift.create({
        data: {
          name: 'Standard General Shift',
          code: `GEN-${randSuffix}`,
          description: 'Standard 9-hour corporate schedule with 15 minutes grace period',
          organizationId: organization.id,
          startTime: '09:00',
          endTime: '18:00',
          workingHours: 8,
          gracePeriod: 15,
          breakDuration: 60,
          workingDays: ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'],
          isDefault: true,
          status: 'active'
        }
      });

      const adminUser = await tx.user.create({
        data: {
          name: adminName ? adminName.trim() : `${companyName} Admin`,
          email: cleanEmail,
          password: hashedPassword,
          role: 'company_admin',
          organizationId: organization.id,
          departmentId: department.id,
          isActive: true
        }
      });

      await tx.subscription.create({
        data: {
          organizationId: organization.id,
          plan: plan || 'growth',
          pricePKR: priceMap[plan] || 18000,
          maxEmployees: seatMap[plan] || 200,
          status: 'active'
        }
      });

      if (leadId) {
        await tx.demoRequest.update({
          where: { id: leadId },
          data: {
            status: 'closed_won',
            tenantCreatedId: organization.id,
            adminUserCreatedId: adminUser.id
          }
        });
      }

      return { organization, branch, shift, adminUser };
    });

    return res.status(201).json({
      success: true,
      message: `Tenant '${provisioned.organization.name}' provisioned successfully!`,
      tenant: {
        organizationId: provisioned.organization.id,
        name: provisioned.organization.name,
        code: provisioned.organization.code,
        plan: plan.toUpperCase(),
        branch: provisioned.branch.name,
        shift: provisioned.shift.name
      },
      credentials: {
        adminName: provisioned.adminUser.name,
        email: cleanEmail,
        temporaryPassword: adminPassword,
        role: provisioned.adminUser.role,
        loginUrl: '/login'
      }
    });
  } catch (error) {
    console.error('❌ Provision Tenant Error:', error);
    return res.status(500).json({
      success: false,
      error: 'Tenant provisioning failed',
      details: error.message
    });
  }
});

module.exports = router;
