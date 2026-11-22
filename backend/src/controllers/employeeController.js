const Employee = require('../models/Employee');
const User = require('../models/User');

// Helper to enforce tenant organization query
const getTenantOrg = (req) => {
  if (req.user && req.user.role !== 'super_admin' && req.user.organization) {
    return req.user.organization;
  }
  return null;
};

// Create Employee
const createEmployee = async (req, res) => {
  try {
    const employeeData = {
      ...req.body,
      createdBy: req.user.userId
    };

    // Scoped tenant isolation: non-super_admin accounts belong to their company organization
    const tenantOrg = getTenantOrg(req);
    if (tenantOrg) {
      employeeData.organization = tenantOrg;
    }

    // Auto-link or create User account if not explicitly passed
    if (!employeeData.user && employeeData.email) {
      let existingUser = await User.findOne({ email: employeeData.email.toLowerCase().trim() });
      if (!existingUser) {
        existingUser = new User({
          name: `${employeeData.firstName || ''} ${employeeData.lastName || ''}`.trim() || 'Employee',
          email: employeeData.email.toLowerCase().trim(),
          password: employeeData.password || 'Employee@123',
          phone: employeeData.phone || '',
          role: 'employee',
          organization: employeeData.organization,
          department: employeeData.department || null,
          isActive: true
        });
        await existingUser.save();
      }
      employeeData.user = existingUser._id;
    }

    const employee = new Employee(employeeData);
    await employee.save();

    // Populate the employee data before returning
    await employee.populate('organization', 'name');
    await employee.populate('branch', 'name');
    await employee.populate('department', 'name');
    await employee.populate('team', 'name');
    await employee.populate('designation', 'title');
    await employee.populate('user', 'name email avatar');
    await employee.populate('reportingManager', 'fullName email');

    res.status(201).json({
      success: true,
      message: 'Employee created successfully',
      data: { employee }
    });
  } catch (error) {
    console.error('❌ Create Employee Error:', error.message);
    res.status(500).json({
      success: false,
      error: 'Failed to create employee',
      details: error.message
    });
  }
};

// Get All Employees
const getAllEmployees = async (req, res) => {
  try {
    const { 
      organization, 
      branch, 
      department, 
      team, 
      designation, 
      employmentType, 
      employmentStatus,
      status, 
      page = 1, 
      limit = 10 
    } = req.query;
    
    const query = {};
    const tenantOrg = getTenantOrg(req);
    if (tenantOrg) {
      query.organization = tenantOrg;
    } else if (organization) {
      query.organization = organization;
    }

    if (branch) query.branch = branch;
    if (department) query.department = department;
    if (team) query.team = team;
    if (designation) query.designation = designation;
    if (employmentType) query.employmentType = employmentType;
    if (employmentStatus) query.employmentStatus = employmentStatus;
    if (status) query.status = status;

    const employees = await Employee.find(query)
      .populate('organization', 'name')
      .populate('branch', 'name')
      .populate('department', 'name')
      .populate('team', 'name')
      .populate('designation', 'title')
      .populate('user', 'name email avatar')
      .populate('reportingManager', 'fullName email')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Employee.countDocuments(query);

    res.status(200).json({
      success: true,
      data: {
        employees,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / limit)
        }
      }
    });
  } catch (error) {
    console.error('❌ Get Employees Error:', error.message);
    res.status(500).json({
      success: false,
      error: 'Failed to get employees',
      details: error.message
    });
  }
};

// Get Employee by ID
const getEmployeeById = async (req, res) => {
  try {
    const query = { _id: req.params.id };
    const tenantOrg = getTenantOrg(req);
    if (tenantOrg) query.organization = tenantOrg;

    const employee = await Employee.findOne(query)
      .populate('organization', 'name')
      .populate('branch', 'name')
      .populate('department', 'name')
      .populate('team', 'name')
      .populate('designation', 'title')
      .populate('user', 'name email avatar')
      .populate('reportingManager', 'fullName email');

    if (!employee) {
      return res.status(404).json({
        success: false,
        error: 'Employee not found'
      });
    }

    res.status(200).json({
      success: true,
      data: { employee }
    });
  } catch (error) {
    console.error('❌ Get Employee Error:', error.message);
    res.status(500).json({
      success: false,
      error: 'Failed to get employee',
      details: error.message
    });
  }
};

// Update Employee
const updateEmployee = async (req, res) => {
  try {
    const query = { _id: req.params.id };
    const tenantOrg = getTenantOrg(req);
    if (tenantOrg) query.organization = tenantOrg;

    const updateData = { ...req.body, updatedAt: Date.now() };
    if (tenantOrg) delete updateData.organization; // Prevent tampering with company tenant

    const employee = await Employee.findOneAndUpdate(
      query,
      updateData,
      { new: true, runValidators: true }
    );

    if (!employee) {
      return res.status(404).json({
        success: false,
        error: 'Employee not found'
      });
    }

    // Populate the updated employee data
    await employee.populate('organization', 'name');
    await employee.populate('branch', 'name');
    await employee.populate('department', 'name');
    await employee.populate('team', 'name');
    await employee.populate('designation', 'title');
    await employee.populate('user', 'name email avatar');
    await employee.populate('reportingManager', 'fullName email');

    res.status(200).json({
      success: true,
      message: 'Employee updated successfully',
      data: { employee }
    });
  } catch (error) {
    console.error('❌ Update Employee Error:', error.message);
    res.status(500).json({
      success: false,
      error: 'Failed to update employee',
      details: error.message
    });
  }
};

// Delete Employee
const deleteEmployee = async (req, res) => {
  try {
    const query = { _id: req.params.id };
    const tenantOrg = getTenantOrg(req);
    if (tenantOrg) query.organization = tenantOrg;

    const employee = await Employee.findOneAndDelete(query);

    if (!employee) {
      return res.status(404).json({
        success: false,
        error: 'Employee not found'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Employee deleted successfully'
    });
  } catch (error) {
    console.error('❌ Delete Employee Error:', error.message);
    res.status(500).json({
      success: false,
      error: 'Failed to delete employee',
      details: error.message
    });
  }
};

// Toggle Employee Status
const toggleEmployeeStatus = async (req, res) => {
  try {
    let status = req.body.status;
    if (typeof status === 'object' && status !== null && status.status) {
      status = status.status;
    }
    
    const query = { _id: req.params.id };
    const tenantOrg = getTenantOrg(req);
    if (tenantOrg) query.organization = tenantOrg;

    const employee = await Employee.findOneAndUpdate(
      query,
      { status, updatedAt: Date.now() },
      { new: true, runValidators: true }
    );

    if (!employee) {
      return res.status(404).json({
        success: false,
        error: 'Employee not found'
      });
    }

    res.status(200).json({
      success: true,
      message: `Employee ${status} successfully`,
      data: { employee }
    });
  } catch (error) {
    console.error('❌ Toggle Employee Status Error:', error.message);
    res.status(500).json({
      success: false,
      error: 'Failed to toggle employee status',
      details: error.message
    });
  }
};

// Add Skill
const addSkill = async (req, res) => {
  try {
    const { skill } = req.body;
    
    const employee = await Employee.findById(req.params.id);
    if (!employee) {
      return res.status(404).json({
        success: false,
        error: 'Employee not found'
      });
    }

    employee.skills.push(skill);
    await employee.save();

    res.status(200).json({
      success: true,
      message: 'Skill added successfully',
      data: { employee }
    });
  } catch (error) {
    console.error('❌ Add Skill Error:', error.message);
    res.status(500).json({
      success: false,
      error: 'Failed to add skill',
      details: error.message
    });
  }
};

// Remove Skill
const removeSkill = async (req, res) => {
  try {
    const { skillId } = req.body;
    
    const employee = await Employee.findById(req.params.id);
    if (!employee) {
      return res.status(404).json({
        success: false,
        error: 'Employee not found'
      });
    }

    employee.skills = employee.skills.filter(skill => skill._id.toString() !== skillId);
    await employee.save();

    res.status(200).json({
      success: true,
      message: 'Skill removed successfully',
      data: { employee }
    });
  } catch (error) {
    console.error('❌ Remove Skill Error:', error.message);
    res.status(500).json({
      success: false,
      error: 'Failed to remove skill',
      details: error.message
    });
  }
};

// Add Certification
const addCertification = async (req, res) => {
  try {
    const { certification } = req.body;
    
    const employee = await Employee.findById(req.params.id);
    if (!employee) {
      return res.status(404).json({
        success: false,
        error: 'Employee not found'
      });
    }

    employee.certifications.push(certification);
    await employee.save();

    res.status(200).json({
      success: true,
      message: 'Certification added successfully',
      data: { employee }
    });
  } catch (error) {
    console.error('❌ Add Certification Error:', error.message);
    res.status(500).json({
      success: false,
      error: 'Failed to add certification',
      details: error.message
    });
  }
};

// Update Document
const updateDocument = async (req, res) => {
  try {
    const { documentType, documentData } = req.body;
    
    const employee = await Employee.findById(req.params.id);
    if (!employee) {
      return res.status(404).json({
        success: false,
        error: 'Employee not found'
      });
    }

    if (documentType === 'cnic') {
      employee.documents.cnic = { ...employee.documents.cnic, ...documentData };
    } else if (documentType === 'contract') {
      employee.documents.contract = { ...employee.documents.contract, ...documentData };
    } else if (documentType === 'degree') {
      employee.documents.degree = { ...employee.documents.degree, ...documentData };
    } else if (documentType === 'resume') {
      employee.documents.resume = { ...employee.documents.resume, ...documentData };
    } else if (documentType === 'certificate') {
      employee.documents.certificates.push(documentData);
    } else if (documentType === 'other') {
      employee.documents.otherDocuments.push(documentData);
    }

    await employee.save();

    res.status(200).json({
      success: true,
      message: 'Document updated successfully',
      data: { employee }
    });
  } catch (error) {
    console.error('❌ Update Document Error:', error.message);
    res.status(500).json({
      success: false,
      error: 'Failed to update document',
      details: error.message
    });
  }
};

// Add Performance Review
const addPerformanceReview = async (req, res) => {
  try {
    const { review } = req.body;
    
    const employee = await Employee.findById(req.params.id);
    if (!employee) {
      return res.status(404).json({
        success: false,
        error: 'Employee not found'
      });
    }

    employee.performanceReviews.push(review);
    await employee.save();

    res.status(200).json({
      success: true,
      message: 'Performance review added successfully',
      data: { employee }
    });
  } catch (error) {
    console.error('❌ Add Performance Review Error:', error.message);
    res.status(500).json({
      success: false,
      error: 'Failed to add performance review',
      details: error.message
    });
  }
};

// Update Team Assignment
const updateTeamAssignment = async (req, res) => {
  try {
    const { teamId } = req.body;
    
    const employee = await Employee.findByIdAndUpdate(
      req.params.id,
      { team: teamId, updatedAt: Date.now() },
      { new: true, runValidators: true }
    );

    if (!employee) {
      return res.status(404).json({
        success: false,
        error: 'Employee not found'
      });
    }

    await employee.populate('team', 'name');

    res.status(200).json({
      success: true,
      message: 'Team assignment updated successfully',
      data: { employee }
    });
  } catch (error) {
    console.error('❌ Update Team Assignment Error:', error.message);
    res.status(500).json({
      success: false,
      error: 'Failed to update team assignment',
      details: error.message
    });
  }
};

// Update Designation
const updateDesignation = async (req, res) => {
  try {
    const { designationId } = req.body;
    
    const employee = await Employee.findByIdAndUpdate(
      req.params.id,
      { designation: designationId, updatedAt: Date.now() },
      { new: true, runValidators: true }
    );

    if (!employee) {
      return res.status(404).json({
        success: false,
        error: 'Employee not found'
      });
    }

    await employee.populate('designation', 'title');

    res.status(200).json({
      success: true,
      message: 'Designation updated successfully',
      data: { employee }
    });
  } catch (error) {
    console.error('❌ Update Designation Error:', error.message);
    res.status(500).json({
      success: false,
      error: 'Failed to update designation',
      details: error.message
    });
  }
};

// Search Employees
const searchEmployees = async (req, res) => {
  try {
    const { search, organization, department, employmentStatus, page = 1, limit = 10 } = req.query;
    
    const query = {};
    const tenantOrg = getTenantOrg(req);
    if (tenantOrg) {
      query.organization = tenantOrg;
    } else if (organization) {
      query.organization = organization;
    }

    if (department) query.department = department;
    if (employmentStatus) query.employmentStatus = employmentStatus;

    if (search) {
      query.$or = [
        { firstName: { $regex: search, $options: 'i' } },
        { lastName: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
        { employeeId: { $regex: search, $options: 'i' } }
      ];
    }

    const employees = await Employee.find(query)
      .populate('organization', 'name')
      .populate('department', 'name')
      .populate('designation', 'title')
      .populate('user', 'name email avatar')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Employee.countDocuments(query);

    res.status(200).json({
      success: true,
      data: {
        employees,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / limit)
        }
      }
    });
  } catch (error) {
    console.error('❌ Search Employees Error:', error.message);
    res.status(500).json({
      success: false,
      error: 'Failed to search employees',
      details: error.message
    });
  }
};

// Bulk Import Employees
const bulkImportEmployees = async (req, res) => {
  try {
    const { employees } = req.body;
    
    if (!Array.isArray(employees) || employees.length === 0) {
      return res.status(400).json({
        success: false,
        error: 'Invalid employee data'
      });
    }

    const tenantOrg = getTenantOrg(req);
    const results = {
      success: 0,
      failed: 0,
      errors: []
    };

    for (const empData of employees) {
      try {
        const item = { ...empData, createdBy: req.user.userId };
        if (tenantOrg) item.organization = tenantOrg;

        // Auto-link/create user if needed
        if (!item.user && item.email) {
          let u = await User.findOne({ email: item.email.toLowerCase().trim() });
          if (!u) {
            u = new User({
              name: `${item.firstName || ''} ${item.lastName || ''}`.trim() || 'Employee',
              email: item.email.toLowerCase().trim(),
              password: item.password || 'Employee@123',
              role: 'employee',
              organization: item.organization,
              isActive: true
            });
            await u.save();
          }
          item.user = u._id;
        }

        const employee = new Employee(item);
        await employee.save();
        results.success++;
      } catch (err) {
        results.failed++;
        results.errors.push({
          employee: empData.employeeId || 'unknown',
          error: err.message
        });
      }
    }

    res.status(200).json({
      success: true,
      message: `Bulk import completed: ${results.success} successful, ${results.failed} failed`,
      data: { results }
    });
  } catch (error) {
    console.error('❌ Bulk Import Error:', error.message);
    res.status(500).json({
      success: false,
      error: 'Failed to bulk import employees',
      details: error.message
    });
  }
};

// Bulk Export Employees
const bulkExportEmployees = async (req, res) => {
  try {
    const { organization, department, format = 'json' } = req.query;
    
    const query = {};
    const tenantOrg = getTenantOrg(req);
    if (tenantOrg) {
      query.organization = tenantOrg;
    } else if (organization) {
      query.organization = organization;
    }

    if (department) query.department = department;

    const employees = await Employee.find(query)
      .populate('organization', 'name')
      .populate('department', 'name')
      .populate('designation', 'title')
      .select('employeeId firstName lastName email department designation employmentStatus');

    if (format === 'csv') {
      const csvHeader = 'Employee ID,First Name,Last Name,Email,Department,Designation,Status\n';
      const csvRows = employees.map(emp => 
        `${emp.employeeId},${emp.firstName},${emp.lastName},${emp.email},${emp.department?.name || ''},${emp.designation?.title || ''},${emp.employmentStatus}`
      ).join('\n');
      
      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', 'attachment; filename=employees.csv');
      return res.send(csvHeader + csvRows);
    }

    res.status(200).json({
      success: true,
      data: { employees, count: employees.length }
    });
  } catch (error) {
    console.error('❌ Bulk Export Error:', error.message);
    res.status(500).json({
      success: false,
      error: 'Failed to bulk export employees',
      details: error.message
    });
  }
};

module.exports = {
  createEmployee,
  getAllEmployees,
  getEmployeeById,
  updateEmployee,
  deleteEmployee,
  toggleEmployeeStatus,
  addSkill,
  removeSkill,
  addCertification,
  updateDocument,
  addPerformanceReview,
  updateTeamAssignment,
  updateDesignation,
  searchEmployees,
  bulkImportEmployees,
  bulkExportEmployees
};