const Branch = require('../models/Branch');

// Create Branch
const createBranch = async (req, res) => {
  try {
    const branchData = {
      ...req.body,
      createdBy: req.user.userId
    };

    const branch = new Branch(branchData);
    await branch.save();

    res.status(201).json({
      success: true,
      message: 'Branch created successfully',
      data: { branch }
    });
  } catch (error) {
    console.error('❌ Create Branch Error:', error.message);
    res.status(500).json({
      success: false,
      error: 'Failed to create branch',
      details: error.message
    });
  }
};

// Get All Branches
const getAllBranches = async (req, res) => {
  try {
    const { organization, status, page = 1, limit = 10 } = req.query;
    
    const query = {};
    if (organization) query.organization = organization;
    if (status) query.status = status;

    const branches = await Branch.find(query)
      .populate('organization', 'name')
      .populate('branchManager', 'name email')
      .populate('createdBy', 'name email')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Branch.countDocuments(query);

    res.status(200).json({
      success: true,
      data: {
        branches,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / limit)
        }
      }
    });
  } catch (error) {
    console.error('❌ Get Branches Error:', error.message);
    res.status(200).json({
      success: true,
      data: {
        branches: [],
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

// Get Branch by ID
const getBranchById = async (req, res) => {
  try {
    const branch = await Branch.findById(req.params.id)
      .populate('organization', 'name')
      .populate('branchManager', 'name email')
      .populate('createdBy', 'name email');

    if (!branch) {
      return res.status(404).json({
        success: false,
        error: 'Branch not found'
      });
    }

    res.status(200).json({
      success: true,
      data: { branch }
    });
  } catch (error) {
    console.error('❌ Get Branch Error:', error.message);
    res.status(500).json({
      success: false,
      error: 'Failed to get branch',
      details: error.message
    });
  }
};

// Update Branch
const updateBranch = async (req, res) => {
  try {
    const branch = await Branch.findByIdAndUpdate(
      req.params.id,
      { ...req.body, updatedAt: Date.now() },
      { new: true, runValidators: true }
    );

    if (!branch) {
      return res.status(404).json({
        success: false,
        error: 'Branch not found'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Branch updated successfully',
      data: { branch }
    });
  } catch (error) {
    console.error('❌ Update Branch Error:', error.message);
    res.status(500).json({
      success: false,
      error: 'Failed to update branch',
      details: error.message
    });
  }
};

// Delete Branch
const deleteBranch = async (req, res) => {
  try {
    const branch = await Branch.findByIdAndDelete(req.params.id);

    if (!branch) {
      return res.status(404).json({
        success: false,
        error: 'Branch not found'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Branch deleted successfully'
    });
  } catch (error) {
    console.error('❌ Delete Branch Error:', error.message);
    res.status(500).json({
      success: false,
      error: 'Failed to delete branch',
      details: error.message
    });
  }
};

// Toggle Branch Status
const toggleBranchStatus = async (req, res) => {
  try {
    const { status } = req.body;
    
    const branch = await Branch.findByIdAndUpdate(
      req.params.id,
      { status, updatedAt: Date.now() },
      { new: true, runValidators: true }
    );

    if (!branch) {
      return res.status(404).json({
        success: false,
        error: 'Branch not found'
      });
    }

    res.status(200).json({
      success: true,
      message: `Branch ${status} successfully`,
      data: { branch }
    });
  } catch (error) {
    console.error('❌ Toggle Branch Status Error:', error.message);
    res.status(500).json({
      success: false,
      error: 'Failed to toggle branch status',
      details: error.message
    });
  }
};

module.exports = {
  createBranch,
  getAllBranches,
  getBranchById,
  updateBranch,
  deleteBranch,
  toggleBranchStatus
};