const Organization = require('../models/Organization');
const Department = require('../models/Department');
const Branch = require('../models/Branch');
const Shift = require('../models/Shift');
const Employee = require('../models/Employee');
const User = require('../models/User');
const Subscription = require('../models/Subscription');
const crypto = require('crypto');

/**
 * 1. Get Companies & Departments Comprehensive SaaS Overview
 * GET /api/saas/companies-overview
 * Accessible by: super_admin
 */
exports.getCompaniesOverview = async (req, res) => {
  try {
    const orgs = await Organization.find().sort({ createdAt: -1 });

    const companiesData = await Promise.all(
      orgs.map(async (org) => {
        // Departments in this company
        const departments = await Department.find({ organization: org._id }).select('name code description status');
        // Branches
        const branchCount = await Branch.countDocuments({ organization: org._id });
        // Shifts
        const shiftCount = await Shift.countDocuments({ organization: org._id });
        // Active Employees
        const employeeCount = await Employee.countDocuments({ 
          organization: org._id, 
          status: { $ne: 'terminated' } 
        });
        // Subscription
        const subscription = await Subscription.findOne({ organization: org._id });
        // Company Super Admin User
        const companyAdmin = await User.findOne({ 
          organization: org._id, 
          role: 'company_admin' 
        }).select('name email isActive lastLogin createdAt');

        // Fallback: check if hr_manager exists if no company_admin yet
        const fallbackAdmin = !companyAdmin ? await User.findOne({ 
          organization: org._id, 
          role: 'hr_manager' 
        }).select('name email isActive lastLogin createdAt') : null;

        return {
          _id: org._id,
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
          departments: departments,
          branchCount,
          shiftCount,
          employeeCount,
          subscription: subscription ? {
            plan: subscription.plan,
            pricePKR: subscription.pricePKR,
            maxEmployees: subscription.maxEmployees,
            status: subscription.status,
            currentPeriodEnd: subscription.currentPeriodEnd
          } : {
            plan: 'growth',
            pricePKR: 18000,
            maxEmployees: 200,
            status: 'active'
          },
          companyAdmin: companyAdmin || fallbackAdmin ? {
            name: (companyAdmin || fallbackAdmin).name,
            email: (companyAdmin || fallbackAdmin).email,
            role: companyAdmin ? 'company_admin' : 'hr_manager',
            roleLabel: companyAdmin ? 'Company Super Admin' : 'HR Manager (Interim Admin)',
            isActive: (companyAdmin || fallbackAdmin).isActive,
            lastLogin: (companyAdmin || fallbackAdmin).lastLogin
          } : null
        };
      })
    );

    // Platform-wide Telemetry
    const totalCompanies = orgs.length;
    const activeCompanies = companiesData.filter(c => c.status === 'active' && c.subscription.status === 'active').length;
    const totalMRR = companiesData.reduce((acc, c) => acc + (c.subscription.status === 'active' ? c.subscription.pricePKR : 0), 0);
    const totalSeatsAllocated = companiesData.reduce((acc, c) => acc + c.subscription.maxEmployees, 0);
    const totalEmployees = await Employee.countDocuments({ status: { $ne: 'terminated' } });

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
 * Accessible by: super_admin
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

    // Check if user already exists
    const existingUser = await User.findOne({ email: cleanEmail });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        error: `A user with email '${cleanEmail}' already exists. Please provide a unique company admin email.`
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
      industry: industry,
      size: plan === 'enterprise' ? '201-500' : plan === 'growth' ? '51-200' : '11-50',
      description: `Active B2B SaaS Client (${plan.toUpperCase()} Plan)`,
      contact: {
        email: cleanEmail,
        phone: phone || '+92 300 0000000',
        website: `https://${rawCode.toLowerCase()}.com`
      },
      address: {
        street: 'HQ Business Center',
        city: city,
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
      code: `${orgCode}-HQ`,
      organization: organization._id,
      address: {
        city: city,
        state: 'Punjab',
        country: 'Pakistan'
      },
      contact: {
        email: cleanEmail,
        phone: phone || '+92 300 0000000'
      },
      isHeadquarters: true,
      status: 'active'
    });
    await branch.save();

    // 3. Create Default Department
    const department = new Department({
      name: 'Executive Management',
      code: `${orgCode}-MGMT`,
      organization: organization._id,
      branch: branch._id,
      contact: {
        email: cleanEmail,
        phone: phone || '+92 300 0000000'
      },
      status: 'active'
    });
    await department.save();

    // 4. Create Default Shift
    const shift = new Shift({
      name: 'Standard Day Shift',
      code: `${orgCode}-SHIFT1`,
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

    // 5. Create Company Super Admin User (role: company_admin)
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

    // 6. Create Subscription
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

    console.log(`[SaaS Provisioner] ✅ New Company Registered: ${organization.name} (${orgCode}) Admin: ${cleanEmail}`);

    return res.status(201).json({
      success: true,
      message: `Company '${organization.name}' successfully registered and provisioned!`,
      company: {
        organizationId: organization._id,
        name: organization.name,
        code: organization.code,
        plan: plan.toUpperCase(),
        branch: branch.name,
        department: department.name,
        shift: shift.name
      },
      credentials: {
        adminName: adminUser.name,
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
