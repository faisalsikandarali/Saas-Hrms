const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { prisma, withCompat } = require('../config/prisma');

// Generate JWT Token
const generateToken = (userId, role, organization = null) => {
  return jwt.sign(
    { userId, role, organization },
    process.env.JWT_SECRET || 'hrms_secret_key_2024',
    { expiresIn: '24h' }
  );
};

const sanitizeUser = (user) => {
  if (!user) return null;
  const copy = { ...user };
  delete copy.password;
  if (copy.organizationId && !copy.organization) {
    copy.organization = copy.organizationId;
  }
  if (copy.departmentId && !copy.department) {
    copy.department = copy.departmentId;
  }
  return withCompat(copy);
};

// Register User
const register = async (req, res) => {
  try {
    const { name, email, password, role, organization, department } = req.body;
    const normalizedEmail = (email || '').toLowerCase().trim();

    const existingUser = await prisma.user.findUnique({
      where: { email: normalizedEmail }
    });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        error: 'User with this email already exists'
      });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const user = await prisma.user.create({
      data: {
        name: name?.trim(),
        email: normalizedEmail,
        password: hashedPassword,
        role: role || 'employee',
        organizationId: organization || null,
        departmentId: department || null
      }
    });

    const token = generateToken(user.id, user.role, user.organizationId);

    res.status(201).json({
      success: true,
      message: 'User registered successfully',
      data: {
        user: sanitizeUser(user),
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
    const normalizedEmail = (email || '').toLowerCase().trim();

    const user = await prisma.user.findUnique({
      where: { email: normalizedEmail }
    });
    if (!user) {
      return res.status(401).json({
        success: false,
        error: 'Invalid email or password'
      });
    }

    if (!user.isActive) {
      return res.status(403).json({
        success: false,
        error: 'Account is deactivated'
      });
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        error: 'Invalid email or password'
      });
    }

    const updatedUser = await prisma.user.update({
      where: { id: user.id },
      data: { lastLogin: new Date() }
    });

    const token = generateToken(updatedUser.id, updatedUser.role, updatedUser.organizationId);
    const emp = await prisma.employee.findFirst({
      where: { userId: updatedUser.id }
    });

    const userData = sanitizeUser(updatedUser);
    if (emp) {
      userData.employeeId = emp.employeeId;
      userData.employee = emp.id;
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
    const user = await prisma.user.findUnique({
      where: { id: req.user.userId }
    });
    if (!user) {
      return res.status(404).json({
        success: false,
        error: 'User not found'
      });
    }

    const emp = await prisma.employee.findFirst({
      where: { userId: user.id }
    });
    const userData = sanitizeUser(user);
    if (emp) {
      userData.employeeId = emp.employeeId;
      userData.employee = emp.id;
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
    const user = await prisma.user.findUnique({
      where: { id: req.user.userId },
      include: {
        organization: { select: { id: true, name: true, code: true, legalName: true, contact: true, address: true } },
        department: { select: { id: true, name: true, code: true } }
      }
    });

    if (!user) {
      return res.status(404).json({ success: false, error: 'User not found' });
    }

    const employee = await prisma.employee.findFirst({
      where: {
        OR: [{ userId: user.id }, { email: user.email }]
      },
      include: {
        department: { select: { id: true, name: true, code: true } },
        designation: { select: { id: true, title: true, code: true } },
        branch: { select: { id: true, name: true, code: true, address: true } },
        organization: { select: { id: true, name: true, code: true } }
      }
    });

    const empCompat = withCompat(employee);
    const userCompat = sanitizeUser(user);

    const profileData = {
      user: userCompat,
      employee: empCompat,
      role: user.role,
      name: user.name,
      email: user.email,
      phone: employee?.phone || user.phone || '',
      avatar: user.avatar || employee?.profilePhoto || null,
      organization: userCompat.organization || empCompat?.organization || null,
      department: empCompat?.department || userCompat.department || null,
      designation: empCompat?.designation || null,
      branch: empCompat?.branch || null,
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

// Update Profile
const updateProfile = async (req, res) => {
  try {
    const { name, phone, avatar, address, emergencyContact, skills } = req.body;

    const user = await prisma.user.findUnique({ where: { id: req.user.userId } });
    if (!user) {
      return res.status(404).json({ success: false, error: 'User not found' });
    }

    const userUpdate = {};
    if (name && name.trim()) userUpdate.name = name.trim();
    if (phone !== undefined) userUpdate.phone = phone.trim();
    if (avatar !== undefined) userUpdate.avatar = avatar;

    const updatedUser = await prisma.user.update({
      where: { id: user.id },
      data: userUpdate
    });

    let employee = await prisma.employee.findFirst({
      where: {
        OR: [{ userId: user.id }, { email: user.email }]
      }
    });

    if (employee) {
      const empUpdate = {};
      if (name && name.trim()) {
        const parts = name.trim().split(' ');
        empUpdate.firstName = parts[0] || employee.firstName;
        empUpdate.lastName = parts.slice(1).join(' ') || employee.lastName || parts[0];
      }
      if (phone !== undefined) empUpdate.phone = phone.trim();
      if (avatar !== undefined) empUpdate.profilePhoto = avatar;
      if (address && typeof address === 'object') {
        empUpdate.address = {
          street: address.street || employee.address?.street || '',
          city: address.city || employee.address?.city || '',
          state: address.state || employee.address?.state || '',
          country: address.country || employee.address?.country || 'Pakistan',
          zipCode: address.zipCode || employee.address?.zipCode || ''
        };
      }
      if (emergencyContact && typeof emergencyContact === 'object') {
        empUpdate.emergencyContact = {
          name: emergencyContact.name || employee.emergencyContact?.name || '',
          relationship: emergencyContact.relationship || employee.emergencyContact?.relationship || '',
          phone: emergencyContact.phone || employee.emergencyContact?.phone || '',
          email: emergencyContact.email || employee.emergencyContact?.email || null
        };
      }
      if (Array.isArray(skills)) {
        empUpdate.skills = skills;
      }

      employee = await prisma.employee.update({
        where: { id: employee.id },
        data: empUpdate
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Profile updated successfully',
      data: {
        user: sanitizeUser(updatedUser),
        employee: withCompat(employee)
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

    const user = await prisma.user.findUnique({ where: { id: req.user.userId } });
    if (!user) {
      return res.status(404).json({ success: false, error: 'User not found' });
    }

    const isMatch = await bcrypt.compare(currentPassword, user.password);
    if (!isMatch) {
      return res.status(400).json({ success: false, error: 'Current password is incorrect' });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(newPassword, salt);

    await prisma.user.update({
      where: { id: user.id },
      data: { password: hashedPassword }
    });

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
  logout,
  getProfile,
  updateProfile,
  changePassword
};
