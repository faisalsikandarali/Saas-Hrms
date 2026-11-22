const Department = require('../models/Department');

// Create Department
const createDepartment = async (req, res) => {
  try {
    const departmentData = {
      ...req.body,
      createdBy: req.user.userId
    };

    const department = new Department(departmentData);
    await department.save();

    res.status(201).json({
      success: true,
      message: 'Department created successfully',
      data: { department }
    });
  } catch (error) {
    console.error('❌ Create Department Error:', error.message);
    res.status(500).json({
      success: false,
      error: 'Failed to create department',
      details: error.message
    });
  }
};

// Get All Departments
const getAllDepartments = async (req, res) => {
  try {
    const { organization, branch, status, page = 1, limit = 10 } = req.query;
    
    const query = {};
    if (organization) query.organization = organization;
    if (branch) query.branch = branch;
    if (status) query.status = status;

    const departments = await Department.find(query)
      .populate('organization', 'name')
      .populate('branch', 'name')
      .populate('headOfDepartment', 'name email')
      .populate('createdBy', 'name email')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Department.countDocuments(query);

    res.status(200).json({
      success: true,
      data: {
        departments,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / limit)
        }
      }
    });
  } catch (error) {
    console.error('❌ Get Departments Error:', error.message);
    res.status(200).json({
      success: true,
      data: {
        departments: [],
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total: 0,
          pages: 0
        }
      }
    });
  }
};

// Get Department by ID
const getDepartmentById = async (req, res) => {
  try {
    const department = await Department.findById(req.params.id)
      .populate('organization', 'name')
      .populate('branch', 'name')
      .populate('headOfDepartment', 'name email')
      .populate('createdBy', 'name email');

    if (!department) {
      return res.status(404).json({
        success: false,
        error: 'Department not found'
      });
    }

    res.status(200).json({
      success: true,
      data: { department }
    });
  } catch (error) {
    console.error('❌ Get Department Error:', error.message);
    res.status(500).json({
      success: false,
      error: 'Failed to get department',
      details: error.message
    });
  }
};

// Update Department
const updateDepartment = async (req, res) => {
  try {
    const department = await Department.findByIdAndUpdate(
      req.params.id,
      { ...req.body, updatedAt: Date.now() },
      { new: true, runValidators: true }
    );

    if (!department) {
      return res.status(404).json({
        success: false,
        error: 'Department not found'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Department updated successfully',
      data: { department }
    });
  } catch (error) {
    console.error('❌ Update Department Error:', error.message);
    res.status(500).json({
      success: false,
      error: 'Failed to update department',
      details: error.message
    });
  }
};

// Delete Department
const deleteDepartment = async (req, res) => {
  try {
    const department = await Department.findByIdAndDelete(req.params.id);

    if (!department) {
      return res.status(404).json({
        success: false,
        error: 'Department not found'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Department deleted successfully'
    });
  } catch (error) {
    console.error('❌ Delete Department Error:', error.message);
    res.status(500).json({
      success: false,
      error: 'Failed to delete department',
      details: error.message
    });
  }
};

// Toggle Department Status
const toggleDepartmentStatus = async (req, res) => {
  try {
    const { status } = req.body;
    
    const department = await Department.findByIdAndUpdate(
      req.params.id,
      { status, updatedAt: Date.now() },
      { new: true, runValidators: true }
    );

    if (!department) {
      return res.status(404).json({
        success: false,
        error: 'Department not found'
      });
    }

    res.status(200).json({
      success: true,
      message: `Department ${status} successfully`,
      data: { department }
    });
  } catch (error) {
    console.error('❌ Toggle Department Status Error:', error.message);
    res.status(500).json({
      success: false,
      error: 'Failed to toggle department status',
      details: error.message
    });
  }
};

module.exports = {
  createDepartment,
  getAllDepartments,
  getDepartmentById,
  updateDepartment,
  deleteDepartment,
  toggleDepartmentStatus
};