const Designation = require('../models/Designation');

// Create Designation
const createDesignation = async (req, res) => {
  try {
    const designationData = {
      ...req.body,
      createdBy: req.user.userId
    };

    const designation = new Designation(designationData);
    await designation.save();

    res.status(201).json({
      success: true,
      message: 'Designation created successfully',
      data: { designation }
    });
  } catch (error) {
    console.error('❌ Create Designation Error:', error.message);
    res.status(500).json({
      success: false,
      error: 'Failed to create designation',
      details: error.message
    });
  }
};

// Get All Designations
const getAllDesignations = async (req, res) => {
  try {
    const { organization, department, level, status, page = 1, limit = 10 } = req.query;
    
    const query = {};
    if (organization) query.organization = organization;
    if (department) query.department = department;
    if (level) query.level = level;
    if (status) query.status = status;

    const designations = await Designation.find(query)
      .populate('organization', 'name')
      .populate('department', 'name')
      .populate('reportingTo', 'title')
      .populate('createdBy', 'name email')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Designation.countDocuments(query);

    res.status(200).json({
      success: true,
      data: {
        designations,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / limit)
        }
      }
    });
  } catch (error) {
    console.error('❌ Get Designations Error:', error.message);
    res.status(200).json({
      success: true,
      data: {
        designations: [],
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

// Get Designation by ID
const getDesignationById = async (req, res) => {
  try {
    const designation = await Designation.findById(req.params.id)
      .populate('organization', 'name')
      .populate('department', 'name')
      .populate('reportingTo', 'title')
      .populate('createdBy', 'name email');

    if (!designation) {
      return res.status(404).json({
        success: false,
        error: 'Designation not found'
      });
    }

    res.status(200).json({
      success: true,
      data: { designation }
    });
  } catch (error) {
    console.error('❌ Get Designation Error:', error.message);
    res.status(500).json({
      success: false,
      error: 'Failed to get designation',
      details: error.message
    });
  }
};

// Update Designation
const updateDesignation = async (req, res) => {
  try {
    const designation = await Designation.findByIdAndUpdate(
      req.params.id,
      { ...req.body, updatedAt: Date.now() },
      { new: true, runValidators: true }
    );

    if (!designation) {
      return res.status(404).json({
        success: false,
        error: 'Designation not found'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Designation updated successfully',
      data: { designation }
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

// Delete Designation
const deleteDesignation = async (req, res) => {
  try {
    const designation = await Designation.findByIdAndDelete(req.params.id);

    if (!designation) {
      return res.status(404).json({
        success: false,
        error: 'Designation not found'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Designation deleted successfully'
    });
  } catch (error) {
    console.error('❌ Delete Designation Error:', error.message);
    res.status(500).json({
      success: false,
      error: 'Failed to delete designation',
      details: error.message
    });
  }
};

// Toggle Designation Status
const toggleDesignationStatus = async (req, res) => {
  try {
    const { status } = req.body;
    
    const designation = await Designation.findByIdAndUpdate(
      req.params.id,
      { status, updatedAt: Date.now() },
      { new: true, runValidators: true }
    );

    if (!designation) {
      return res.status(404).json({
        success: false,
        error: 'Designation not found'
      });
    }

    res.status(200).json({
      success: true,
      message: `Designation ${status} successfully`,
      data: { designation }
    });
  } catch (error) {
    console.error('❌ Toggle Designation Status Error:', error.message);
    res.status(500).json({
      success: false,
      error: 'Failed to toggle designation status',
      details: error.message
    });
  }
};

module.exports = {
  createDesignation,
  getAllDesignations,
  getDesignationById,
  updateDesignation,
  deleteDesignation,
  toggleDesignationStatus
};