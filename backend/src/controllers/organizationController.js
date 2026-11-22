const Organization = require('../models/Organization');

// Create Organization
const createOrganization = async (req, res) => {
  try {
    const organizationData = {
      ...req.body,
      createdBy: req.user.userId
    };

    const organization = new Organization(organizationData);
    await organization.save();

    res.status(201).json({
      success: true,
      message: 'Organization created successfully',
      data: { organization }
    });
  } catch (error) {
    console.error('❌ Create Organization Error:', error.message);
    res.status(500).json({
      success: false,
      error: 'Failed to create organization',
      details: error.message
    });
  }
};

// Get All Organizations
const getAllOrganizations = async (req, res) => {
  try {
    const { status, page = 1, limit = 10 } = req.query;
    
    const query = {};
    if (status) query.status = status;

    const organizations = await Organization.find(query)
      .populate('createdBy', 'name email')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Organization.countDocuments(query);

    res.status(200).json({
      success: true,
      data: {
        organizations,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / limit)
        }
      }
    });
  } catch (error) {
    console.error('❌ Get Organizations Error:', error.message);
    const pageNum = parseInt(req.query?.page) || 1;
    const limitNum = parseInt(req.query?.limit) || 10;
    res.status(500).json({
      success: true,
      data: {
        organizations: [],
        pagination: {
          page: pageNum,
          limit: limitNum,
          total: 0,
          pages: 0
        }
      }
    });
  }
};

// Get Organization by ID
const getOrganizationById = async (req, res) => {
  try {
    const organization = await Organization.findById(req.params.id)
      .populate('createdBy', 'name email');

    if (!organization) {
      return res.status(404).json({
        success: false,
        error: 'Organization not found'
      });
    }

    res.status(200).json({
      success: true,
      data: { organization }
    });
  } catch (error) {
    console.error('❌ Get Organization Error:', error.message);
    res.status(500).json({
      success: false,
      error: 'Failed to get organization',
      details: error.message
    });
  }
};

// Update Organization
const updateOrganization = async (req, res) => {
  try {
    const organization = await Organization.findByIdAndUpdate(
      req.params.id,
      { ...req.body, updatedAt: Date.now() },
      { new: true, runValidators: true }
    );

    if (!organization) {
      return res.status(404).json({
        success: false,
        error: 'Organization not found'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Organization updated successfully',
      data: { organization }
    });
  } catch (error) {
    console.error('❌ Update Organization Error:', error.message);
    res.status(500).json({
      success: false,
      error: 'Failed to update organization',
      details: error.message
    });
  }
};

// Delete Organization
const deleteOrganization = async (req, res) => {
  try {
    const organization = await Organization.findByIdAndDelete(req.params.id);

    if (!organization) {
      return res.status(404).json({
        success: false,
        error: 'Organization not found'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Organization deleted successfully'
    });
  } catch (error) {
    console.error('❌ Delete Organization Error:', error.message);
    res.status(500).json({
      success: false,
      error: 'Failed to delete organization',
      details: error.message
    });
  }
};

// Activate/Deactivate Organization
const toggleOrganizationStatus = async (req, res) => {
  try {
    const { status } = req.body;
    
    const organization = await Organization.findByIdAndUpdate(
      req.params.id,
      { status, updatedAt: Date.now() },
      { new: true, runValidators: true }
    );

    if (!organization) {
      return res.status(404).json({
        success: false,
        error: 'Organization not found'
      });
    }

    res.status(200).json({
      success: true,
      message: `Organization ${status} successfully`,
      data: { organization }
    });
  } catch (error) {
    console.error('❌ Toggle Organization Status Error:', error.message);
    res.status(500).json({
      success: false,
      error: 'Failed to toggle organization status',
      details: error.message
    });
  }
};

module.exports = {
  createOrganization,
  getAllOrganizations,
  getOrganizationById,
  updateOrganization,
  deleteOrganization,
  toggleOrganizationStatus
};