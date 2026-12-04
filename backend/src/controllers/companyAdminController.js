const bcrypt = require('bcryptjs');
const { prisma, withCompat } = require('../config/prisma');

exports.getCompanyOverview = async (req, res) => {
  try {
    const orgId = req.user.organization;
    if (!orgId) {
      return res.status(400).json({ success: false, error: 'No organization attached to account' });
    }

    const org = await prisma.organization.findUnique({ where: { id: orgId } });
    if (!org) {
      return res.status(404).json({ success: false, error: 'Organization not found' });
    }

    const [subscription, employeeCount, departmentCount, branchCount, shiftCount, hrManagerCount] = await Promise.all([
      prisma.subscription.findUnique({ where: { organizationId: orgId } }),
      prisma.employee.count({ where: { organizationId: orgId, status: { not: 'terminated' } } }),
      prisma.department.count({ where: { organizationId: orgId } }),
      prisma.branch.count({ where: { organizationId: orgId } }),
      prisma.shift.count({ where: { organizationId: orgId } }),
      prisma.user.count({ where: { organizationId: orgId, role: 'hr_manager' } })
    ]);

    const maxEmployees = subscription?.maxEmployees || 200;
    const plan = subscription?.plan || 'growth';

    return res.status(200).json({
      success: true,
      data: {
        organization: withCompat(org),
        subscription: {
          plan,
          status: subscription?.status || 'active',
          pricePKR: subscription?.pricePKR || 18000,
          maxEmployees,
          usedEmployees: employeeCount,
          availableEmployees: Math.max(0, maxEmployees - employeeCount),
          seatUtilizationRate: ((employeeCount / maxEmployees) * 100).toFixed(1)
        },
        counts: {
          employees: employeeCount,
          departments: departmentCount,
          branches: branchCount,
          shifts: shiftCount,
          hrManagers: hrManagerCount
        }
      }
    });
  } catch (error) {
    console.error('❌ Company Overview Error:', error);
    return res.status(500).json({ success: false, error: error.message });
  }
};

exports.getCompanyProfile = async (req, res) => {
  try {
    const org = await prisma.organization.findUnique({ where: { id: req.user.organization } });
    if (!org) {
      return res.status(404).json({ success: false, error: 'Organization not found' });
    }
    return res.status(200).json({ success: true, organization: withCompat(org) });
  } catch (error) {
    return res.status(500).json({ success: false, error: error.message });
  }
};

exports.updateCompanyProfile = async (req, res) => {
  try {
    const { name, legalName, industry, description, contact, address } = req.body;
    const update = {};
    if (name) update.name = name.trim();
    if (legalName) update.legalName = legalName.trim();
    if (industry) update.industry = industry;
    if (description !== undefined) update.description = description;
    if (contact) update.contact = contact;
    if (address) update.address = address;

    const org = await prisma.organization.update({
      where: { id: req.user.organization },
      data: update
    });

    return res.status(200).json({
      success: true,
      message: 'Company profile updated successfully',
      organization: withCompat(org)
    });
  } catch (error) {
    return res.status(500).json({ success: false, error: error.message });
  }
};

exports.getCompanyUsers = async (req, res) => {
  try {
    const users = await prisma.user.findMany({
      where: { organizationId: req.user.organization },
      include: { department: { select: { id: true, name: true, code: true } } },
      orderBy: [{ role: 'asc' }, { createdAt: 'desc' }]
    });

    const sanitized = users.map(u => {
      const c = { ...u };
      delete c.password;
      return withCompat(c);
    });

    return res.status(200).json({
      success: true,
      count: sanitized.length,
      users: sanitized
    });
  } catch (error) {
    return res.status(500).json({ success: false, error: error.message });
  }
};

exports.createCompanyUser = async (req, res) => {
  try {
    const { name, email, password, role = 'hr_manager', departmentId } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        error: 'Name, email, and password are required to create a company user.'
      });
    }

    const cleanEmail = email.trim().toLowerCase();

    if (role === 'super_admin' || role === 'sales_agent') {
      return res.status(403).json({
        success: false,
        error: 'Invalid role assignment. Company Admin can only create HR Managers, Managers, or Employees.'
      });
    }

    const existing = await prisma.user.findUnique({ where: { email: cleanEmail } });
    if (existing) {
      return res.status(400).json({
        success: false,
        error: `User with email '${cleanEmail}' already exists.`
      });
    }

    let dept = null;
    if (departmentId) {
      dept = await prisma.department.findFirst({ where: { id: departmentId, organizationId: req.user.organization } });
    } else {
      dept = await prisma.department.findFirst({ where: { organizationId: req.user.organization } });
    }

    const hashedPassword = await bcrypt.hash(password, await bcrypt.genSalt(10));

    const newUser = await prisma.user.create({
      data: {
        name: name.trim(),
        email: cleanEmail,
        password: hashedPassword,
        role,
        organizationId: req.user.organization,
        departmentId: dept?.id || null,
        isActive: true
      }
    });

    const returnUser = { ...newUser };
    delete returnUser.password;

    return res.status(201).json({
      success: true,
      message: `${role === 'hr_manager' ? 'HR Manager' : 'User'} created successfully!`,
      user: withCompat(returnUser)
    });
  } catch (error) {
    console.error('❌ Create Company User Error:', error);
    return res.status(500).json({ success: false, error: error.message });
  }
};

exports.resetUserPassword = async (req, res) => {
  try {
    const { newPassword } = req.body;
    if (!newPassword || newPassword.length < 6) {
      return res.status(400).json({
        success: false,
        error: 'New password is required and must be at least 6 characters.'
      });
    }

    const user = await prisma.user.findFirst({
      where: { id: req.params.id, organizationId: req.user.organization }
    });

    if (!user) {
      return res.status(404).json({ success: false, error: 'User not found in your company.' });
    }

    const hashedPassword = await bcrypt.hash(newPassword, await bcrypt.genSalt(10));
    await prisma.user.update({
      where: { id: user.id },
      data: { password: hashedPassword }
    });

    return res.status(200).json({
      success: true,
      message: `Password for ${user.name} has been reset successfully.`
    });
  } catch (error) {
    return res.status(500).json({ success: false, error: error.message });
  }
};

exports.toggleUserStatus = async (req, res) => {
  try {
    const user = await prisma.user.findFirst({
      where: { id: req.params.id, organizationId: req.user.organization }
    });

    if (!user) {
      return res.status(404).json({ success: false, error: 'User not found in your company.' });
    }

    if (user.id === req.user.userId) {
      return res.status(400).json({ success: false, error: 'You cannot deactivate your own administrative account.' });
    }

    const updated = await prisma.user.update({
      where: { id: user.id },
      data: { isActive: !user.isActive }
    });

    return res.status(200).json({
      success: true,
      message: `User ${updated.name} is now ${updated.isActive ? 'Active' : 'Suspended'}.`,
      isActive: updated.isActive
    });
  } catch (error) {
    return res.status(500).json({ success: false, error: error.message });
  }
};

exports.deleteCompanyUser = async (req, res) => {
  try {
    const user = await prisma.user.findFirst({
      where: { id: req.params.id, organizationId: req.user.organization }
    });

    if (!user) {
      return res.status(404).json({ success: false, error: 'User not found in your company.' });
    }

    if (user.id === req.user.userId) {
      return res.status(400).json({ success: false, error: 'Cannot delete your own admin account.' });
    }

    await prisma.user.delete({ where: { id: user.id } });

    return res.status(200).json({
      success: true,
      message: `User ${user.name} removed successfully.`
    });
  } catch (error) {
    return res.status(500).json({ success: false, error: error.message });
  }
};
