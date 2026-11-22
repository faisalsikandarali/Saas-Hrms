const Organization = require('../models/Organization');
const Department = require('../models/Department');
const Branch = require('../models/Branch');
const Shift = require('../models/Shift');
const Employee = require('../models/Employee');
const User = require('../models/User');
const Subscription = require('../models/Subscription');

/**
 * 1. Get Company Super Admin Overview & Telemetry
 * GET /api/company/overview
 */
exports.getCompanyOverview = async (req, res) => {
  try {
    const orgId = req.user.organization;
    if (!orgId) {
      return res.status(400).json({ success: false, error: 'No organization attached to account' });
    }

    const org = await Organization.findById(orgId);
    if (!org) {
      return res.status(404).json({ success: false, error: 'Organization not found' });
    }

    const subscription = await Subscription.findOne({ organization: orgId });
    const employeeCount = await Employee.countDocuments({ organization: orgId, status: { $ne: 'terminated' } });
    const departmentCount = await Department.countDocuments({ organization: orgId });
    const branchCount = await Branch.countDocuments({ organization: orgId });
    const shiftCount = await Shift.countDocuments({ organization: orgId });
    const hrManagerCount = await User.countDocuments({ organization: orgId, role: 'hr_manager' });

    const maxEmployees = subscription?.maxEmployees || 200;
    const plan = subscription?.plan || 'growth';

    return res.status(200).json({
      success: true,
      data: {
        organization: org,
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

/**
 * 2. Get & Update Company Profile
 * GET /api/company/profile
 * PATCH /api/company/profile
 */
exports.getCompanyProfile = async (req, res) => {
  try {
    const org = await Organization.findById(req.user.organization);
    if (!org) {
      return res.status(404).json({ success: false, error: 'Organization not found' });
    }
    return res.status(200).json({ success: true, organization: org });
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

    const org = await Organization.findByIdAndUpdate(
      req.user.organization,
      { $set: update },
      { new: true, runValidators: true }
    );

    return res.status(200).json({
      success: true,
      message: 'Company profile updated successfully',
      organization: org
    });
  } catch (error) {
    return res.status(500).json({ success: false, error: error.message });
  }
};

/**
 * 3. List Company Users (Company Admin, HR Managers, Employees)
 * GET /api/company/users
 */
exports.getCompanyUsers = async (req, res) => {
  try {
    const users = await User.find({ organization: req.user.organization })
      .populate('department', 'name code')
      .select('-password')
      .sort({ role: 1, createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: users.length,
      users
    });
  } catch (error) {
    return res.status(500).json({ success: false, error: error.message });
  }
};

/**
 * 4. Create User (Specifically HR Manager, Department Manager, or Staff)
 * POST /api/company/users
 */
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

    // Prevent creating super_admin or sales_agent inside a tenant
    if (role === 'super_admin' || role === 'sales_agent') {
      return res.status(403).json({
        success: false,
        error: 'Invalid role assignment. Company Admin can only create HR Managers, Managers, or Employees.'
      });
    }

    // Check if user email already exists
    const existing = await User.findOne({ email: cleanEmail });
    if (existing) {
      return res.status(400).json({
        success: false,
        error: `User with email '${cleanEmail}' already exists.`
      });
    }

    let dept = null;
    if (departmentId) {
      dept = await Department.findOne({ _id: departmentId, organization: req.user.organization });
    } else {
      dept = await Department.findOne({ organization: req.user.organization });
    }

    const newUser = new User({
      name: name.trim(),
      email: cleanEmail,
      password: password,
      role: role,
      organization: req.user.organization,
      department: dept?._id,
      isActive: true
    });

    await newUser.save();

    console.log(`[CompanyAdmin] Created new user: ${newUser.name} (${newUser.email}) Role: ${newUser.role}`);

    const returnUser = newUser.toObject();
    delete returnUser.password;

    return res.status(201).json({
      success: true,
      message: `${role === 'hr_manager' ? 'HR Manager' : 'User'} created successfully!`,
      user: returnUser
    });
  } catch (error) {
    console.error('❌ Create Company User Error:', error);
    return res.status(500).json({ success: false, error: error.message });
  }
};

/**
 * 5. Reset User Password (HR Manager or Employee)
 * PATCH /api/company/users/:id/password
 */
exports.resetUserPassword = async (req, res) => {
  try {
    const { newPassword } = req.body;
    if (!newPassword || newPassword.length < 6) {
      return res.status(400).json({
        success: false,
        error: 'New password is required and must be at least 6 characters.'
      });
    }

    const user = await User.findOne({
      _id: req.params.id,
      organization: req.user.organization
    });

    if (!user) {
      return res.status(404).json({ success: false, error: 'User not found in your company.' });
    }

    user.password = newPassword;
    await user.save();

    return res.status(200).json({
      success: true,
      message: `Password for ${user.name} has been reset successfully.`
    });
  } catch (error) {
    return res.status(500).json({ success: false, error: error.message });
  }
};

/**
 * 6. Toggle User Active / Inactive Status
 * PATCH /api/company/users/:id/status
 */
exports.toggleUserStatus = async (req, res) => {
  try {
    const user = await User.findOne({
      _id: req.params.id,
      organization: req.user.organization
    });

    if (!user) {
      return res.status(404).json({ success: false, error: 'User not found in your company.' });
    }

    // Protect against self-deactivation of the main company admin
    if (user._id.toString() === req.user.userId.toString()) {
      return res.status(400).json({ success: false, error: 'You cannot deactivate your own administrative account.' });
    }

    user.isActive = !user.isActive;
    await user.save();

    return res.status(200).json({
      success: true,
      message: `User ${user.name} is now ${user.isActive ? 'Active' : 'Suspended'}.`,
      isActive: user.isActive
    });
  } catch (error) {
    return res.status(500).json({ success: false, error: error.message });
  }
};

/**
 * 7. Delete Company User
 * DELETE /api/company/users/:id
 */
exports.deleteCompanyUser = async (req, res) => {
  try {
    const user = await User.findOne({
      _id: req.params.id,
      organization: req.user.organization
    });

    if (!user) {
      return res.status(404).json({ success: false, error: 'User not found in your company.' });
    }

    if (user._id.toString() === req.user.userId.toString()) {
      return res.status(400).json({ success: false, error: 'Cannot delete your own admin account.' });
    }

    await User.findByIdAndDelete(req.params.id);

    return res.status(200).json({
      success: true,
      message: `User ${user.name} removed successfully.`
    });
  } catch (error) {
    return res.status(500).json({ success: false, error: error.message });
  }
};
