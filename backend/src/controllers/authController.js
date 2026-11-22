const User = require('../models/User');
const Employee = require('../models/Employee');
const jwt = require('jsonwebtoken');

// Generate JWT Token
const generateToken = (userId, role, organization = null) => {
  return jwt.sign(
    { userId, role, organization },
    process.env.JWT_SECRET || 'hrms_secret_key_2024',
    { expiresIn: '24h' }
  );
};

// Register User
const register = async (req, res) => {
  try {
    const { name, email, password, role, organization, department } = req.body;

    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        error: 'User with this email already exists'
      });
    }

    // Create new user
    const user = new User({
      name,
      email,
      password,
      role,
      organization,
      department
    });

    await user.save();

    // Generate token
    const token = generateToken(user._id, user.role, user.organization);

    res.status(201).json({
      success: true,
      message: 'User registered successfully',
      data: {
        user: user.toJSON(),
        token
      }
    });
  } catch (error) {
    console.error('❌ Registration Error:', error.message);
    res.status(500).json({
      success: false,
      error: 'Registration failed',
      details: error.message
    });
  }
};

// Login User
const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Find user by email
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(401).json({
        success: false,
        error: 'Invalid email or password'
      });
    }

    // Check if user is active
    if (!user.isActive) {
      return res.status(403).json({
        success: false,
        error: 'Account is deactivated'
      });
    }

    // Compare password
    const isPasswordValid = await user.comparePassword(password);
    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        error: 'Invalid email or password'
      });
    }

    // Update last login
    user.lastLogin = new Date();
    await user.save();

    // Generate token
    const token = generateToken(user._id, user.role, user.organization);
    const emp = await Employee.findOne({ user: user._id });
    const userData = user.toJSON();
    if (emp) {
      userData.employeeId = emp.employeeId;
      userData.employee = emp._id;
    }

    res.status(200).json({
      success: true,
      message: 'Login successful',
      data: {
        user: userData,
        token
      }
    });
  } catch (error) {
    console.error('❌ Login Error:', error.message);
    res.status(500).json({
      success: false,
      error: 'Login failed',
      details: error.message
    });
  }
};

// Get Current User
const getCurrentUser = async (req, res) => {
  try {
    const user = await User.findById(req.user.userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        error: 'User not found'
      });
    }

    const emp = await Employee.findOne({ user: user._id });
    const userData = user.toJSON();
    if (emp) {
      userData.employeeId = emp.employeeId;
      userData.employee = emp._id;
    }

    res.status(200).json({
      success: true,
      data: {
        user: userData
      }
    });
  } catch (error) {
    console.error('❌ Get User Error:', error.message);
    res.status(500).json({
      success: false,
      error: 'Failed to get user',
      details: error.message
    });
  }
};

// Logout User
const logout = async (req, res) => {
  try {
    res.status(200).json({
      success: true,
      message: 'Logout successful'
    });
  } catch (error) {
    console.error('❌ Logout Error:', error.message);
    res.status(500).json({
      success: false,
      error: 'Logout failed',
      details: error.message
    });
  }
};

// Get Complete User & Employee Profile
const getProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user.userId)
      .populate('organization', 'name code legalName contact address')
      .populate('department', 'name code');

    if (!user) {
      return res.status(404).json({ success: false, error: 'User not found' });
    }

    // Attempt to find linked employee record
    const employee = await Employee.findOne({
      $or: [{ user: user._id }, { email: user.email }]
    })
      .populate('department', 'name code')
      .populate('designation', 'title code')
      .populate('branch', 'name code address')
      .populate('organization', 'name code');

    const profileData = {
      user: user.toJSON(),
      employee: employee ? employee.toObject() : null,
      role: user.role,
      name: user.name,
      email: user.email,
      phone: employee?.phone || user.phone || '',
      avatar: user.avatar || employee?.profilePhoto || null,
      organization: user.organization || employee?.organization || null,
      department: employee?.department || user.department || null,
      designation: employee?.designation || null,
      branch: employee?.branch || null,
      employeeId: employee?.employeeId || null,
      joiningDate: employee?.joiningDate || null,
      employmentType: employee?.employmentType || 'full_time',
      employmentStatus: employee?.employmentStatus || 'active',
      address: employee?.address || null,
      emergencyContact: employee?.emergencyContact || null,
      workSchedule: employee?.workSchedule || null,
      skills: employee?.skills || [],
      salary: employee?.salary ? { currency: employee.salary.currency || 'PKR', basic: employee.salary.basic || 0 } : null
    };

    return res.status(200).json({
      success: true,
      data: profileData
    });
  } catch (error) {
    console.error('❌ Get Profile Error:', error.message);
    return res.status(500).json({ success: false, error: 'Failed to fetch profile', details: error.message });
  }
};

// Update Profile (Name, Phone, Avatar, Address, Emergency Contact, Skills)
const updateProfile = async (req, res) => {
  try {
    const { name, phone, avatar, address, emergencyContact, skills } = req.body;

    const user = await User.findById(req.user.userId);
    if (!user) {
      return res.status(404).json({ success: false, error: 'User not found' });
    }

    if (name && name.trim()) user.name = name.trim();
    if (phone !== undefined) user.phone = phone.trim();
    if (avatar !== undefined) user.avatar = avatar;
    user.updatedAt = new Date();
    await user.save();

    // Sync with Employee record if exists
    let employee = await Employee.findOne({
      $or: [{ user: user._id }, { email: user.email }]
    });

    if (employee) {
      if (name && name.trim()) {
        const parts = name.trim().split(' ');
        employee.firstName = parts[0] || employee.firstName;
        employee.lastName = parts.slice(1).join(' ') || employee.lastName || parts[0];
      }
      if (phone !== undefined) employee.phone = phone.trim();
      if (avatar !== undefined) employee.profilePhoto = avatar;
      if (address && typeof address === 'object') {
        employee.address = {
          street: address.street || employee.address?.street || '',
          city: address.city || employee.address?.city || '',
          state: address.state || employee.address?.state || '',
          country: address.country || employee.address?.country || 'Pakistan',
          zipCode: address.zipCode || employee.address?.zipCode || ''
        };
      }
      if (emergencyContact && typeof emergencyContact === 'object') {
        employee.emergencyContact = {
          name: emergencyContact.name || employee.emergencyContact?.name || '',
          relationship: emergencyContact.relationship || employee.emergencyContact?.relationship || '',
          phone: emergencyContact.phone || employee.emergencyContact?.phone || '',
          email: emergencyContact.email || employee.emergencyContact?.email || null
        };
      }
      if (Array.isArray(skills)) {
        employee.skills = skills;
      }
      await employee.save();
    }

    return res.status(200).json({
      success: true,
      message: 'Profile updated successfully',
      data: {
        user: user.toJSON(),
        employee: employee ? employee.toObject() : null
      }
    });
  } catch (error) {
    console.error('❌ Update Profile Error:', error.message);
    return res.status(500).json({ success: false, error: 'Failed to update profile', details: error.message });
  }
};

// Change Password
const changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      return res.status(400).json({ success: false, error: 'Current password and new password are required' });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({ success: false, error: 'New password must be at least 6 characters long' });
    }

    const user = await User.findById(req.user.userId);
    if (!user) {
      return res.status(404).json({ success: false, error: 'User not found' });
    }

    const isMatch = await user.comparePassword(currentPassword);
    if (!isMatch) {
      return res.status(400).json({ success: false, error: 'Current password is incorrect' });
    }

    user.password = newPassword;
    user.updatedAt = new Date();
    await user.save();

    return res.status(200).json({
      success: true,
      message: 'Password changed successfully'
    });
  } catch (error) {
    console.error('❌ Change Password Error:', error.message);
    return res.status(500).json({ success: false, error: 'Failed to change password', details: error.message });
  }
};

module.exports = {
  register,
  login,
  getCurrentUser,
  getProfile,
  updateProfile,
  changePassword,
  logout
};