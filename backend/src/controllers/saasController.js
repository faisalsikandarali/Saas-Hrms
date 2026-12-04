const crypto = require('crypto');
const bcrypt = require('bcryptjs');
const { prisma, withCompat } = require('../config/prisma');

/**
 * 1. Get Companies & Departments Comprehensive SaaS Overview
 * GET /api/saas/companies-overview
 */
exports.getCompaniesOverview = async (req, res) => {
  try {
    const orgs = await prisma.organization.findMany({
      orderBy: { createdAt: 'desc' }
    });

    const companiesData = await Promise.all(
      orgs.map(async (org) => {
        const [departments, branchCount, shiftCount, employeeCount, subscription, companyAdmin] = await Promise.all([
          prisma.department.findMany({
            where: { organizationId: org.id },
            select: { id: true, name: true, code: true, description: true, status: true }
          }),
          prisma.branch.count({ where: { organizationId: org.id } }),
          prisma.shift.count({ where: { organizationId: org.id } }),
          prisma.employee.count({ where: { organizationId: org.id, status: { not: 'terminated' } } }),
          prisma.subscription.findUnique({ where: { organizationId: org.id } }),
          prisma.user.findFirst({
            where: { organizationId: org.id, role: 'company_admin' },
            select: { name: true, email: true, isActive: true, lastLogin: true, createdAt: true }
          })
        ]);

        const fallbackAdmin = !companyAdmin
          ? await prisma.user.findFirst({
              where: { organizationId: org.id, role: 'hr_manager' },
              select: { name: true, email: true, isActive: true, lastLogin: true, createdAt: true }
            })
          : null;

        const adminUser = companyAdmin || fallbackAdmin;

        return {
          id: org.id,
          _id: org.id,
          name: org.name,
          code: org.code,
          legalName: org.legalName || org.name,
          industry: org.industry || 'Enterprise',
          size: org.size || 'medium',
          status: org.status || 'active',
          contact: org.contact || {},
          address: org.address || {},
          createdAt: org.createdAt,
          departmentCount: departments.length,
          departments: withCompat(departments),
          branchCount,
          shiftCount,
          employeeCount,
          subscription: subscription
            ? {
                plan: subscription.plan,
                pricePKR: subscription.pricePKR,
                maxEmployees: subscription.maxEmployees,
                status: subscription.status,
                currentPeriodEnd: subscription.currentPeriodEnd
              }
            : {
                plan: 'growth',
                pricePKR: 18000,
                maxEmployees: 200,
                status: 'active'
              },
          companyAdmin: adminUser
            ? {
                name: adminUser.name,
                email: adminUser.email,
                role: companyAdmin ? 'company_admin' : 'hr_manager',
                roleLabel: companyAdmin ? 'Company Super Admin' : 'HR Manager (Interim Admin)',
                isActive: adminUser.isActive,
                lastLogin: adminUser.lastLogin
              }
            : null
        };
      })
    );

    const totalCompanies = orgs.length;
    const activeCompanies = companiesData.filter(c => c.status === 'active' && c.subscription.status === 'active').length;
    const totalMRR = companiesData.reduce((acc, c) => acc + (c.subscription.status === 'active' ? c.subscription.pricePKR : 0), 0);
    const totalSeatsAllocated = companiesData.reduce((acc, c) => acc + c.subscription.maxEmployees, 0);
    const totalEmployees = await prisma.employee.count({ where: { status: { not: 'terminated' } } });

    return res.status(200).json({
      success: true,
      telemetry: {
        totalCompanies,
        activeCompanies,
        totalMRR,
        totalSeatsAllocated,
        totalEmployees,
        currency: 'PKR'
      },
      companies: companiesData
    });
  } catch (error) {
    console.error('❌ SaaS Companies Overview Error:', error);
    return res.status(500).json({ success: false, error: error.message });
  }
};

/**
 * 2. Register & Provision New Company Directly
 * POST /api/saas/register-company
 */
exports.registerCompany = async (req, res) => {
  try {
    const {
      companyName,
      adminName,
      adminEmail,
      adminPassword = 'Password123!',
      phone,
      plan = 'growth',
      industry = 'Enterprise Technology',
      city = 'Lahore'
    } = req.body;

    if (!companyName || !adminEmail) {
      return res.status(400).json({
        success: false,
        error: 'Company Name and Admin Email are required.'
      });
    }

    const cleanEmail = adminEmail.trim().toLowerCase();

    const existingUser = await prisma.user.findUnique({ where: { email: cleanEmail } });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        error: `A user with email '${cleanEmail}' already exists. Please provide a unique company admin email.`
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
          industry,
          size: plan === 'enterprise' ? '201-500' : plan === 'growth' ? '51-200' : '11-50',
          description: `Active B2B SaaS Client (${plan.toUpperCase()} Plan)`,
          contact: {
            email: cleanEmail,
            phone: phone || '+92 300 0000000',
            website: `https://${rawCode.toLowerCase()}.com`
          },
          address: {
            street: 'HQ Business Center',
            city,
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
          code: `${orgCode}-HQ`,
          organizationId: organization.id,
          address: { city, state: 'Punjab', country: 'Pakistan', street: 'HQ Business Center', zipCode: '54000' },
          contact: { email: cleanEmail, phone: phone || '+92 300 0000000' },
          headBranch: true,
          status: 'active'
        }
      });

      const department = await tx.department.create({
        data: {
          name: 'Executive Management',
          code: `${orgCode}-MGMT`,
          organizationId: organization.id,
          branchId: branch.id,
          contact: { email: cleanEmail, phone: phone || '+92 300 0000000' },
          status: 'active'
        }
      });

      const shift = await tx.shift.create({
        data: {
          name: 'Standard Day Shift',
          code: `${orgCode}-SHIFT1`,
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
          status: 'active',
          trialEndsAt: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000),
          currentPeriodEnd: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)
        }
      });

      return { organization, branch, department, shift, adminUser };
    });

    console.log(`[SaaS Provisioner] ✅ New Company Registered (MySQL): ${provisioned.organization.name} (${orgCode})`);

    return res.status(201).json({
      success: true,
      message: `Company '${provisioned.organization.name}' successfully registered and provisioned!`,
      company: {
        organizationId: provisioned.organization.id,
        name: provisioned.organization.name,
        code: provisioned.organization.code,
        plan: plan.toUpperCase(),
        branch: provisioned.branch.name,
        department: provisioned.department.name,
        shift: provisioned.shift.name
      },
      credentials: {
        adminName: provisioned.adminUser.name,
        email: cleanEmail,
        temporaryPassword: adminPassword,
        role: 'company_admin',
        roleLabel: 'Company Super Admin',
        loginUrl: '/login'
      }
    });
  } catch (error) {
    console.error('❌ SaaS Register Company Error:', error);
    return res.status(500).json({ success: false, error: error.message });
  }
};
