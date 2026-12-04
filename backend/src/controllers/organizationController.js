const { prisma, withCompat } = require('../config/prisma');

// Create Organization
const createOrganization = async (req, res) => {
  try {
    const {
      name, code, legalName, logo, industry, size,
      description, contact, address, socialMedia, status, settings
    } = req.body;

    const organization = await prisma.organization.create({
      data: {
        name: name?.trim(),
        code: (code || `ORG-${Date.now().toString(36)}`).toUpperCase().trim(),
        legalName: legalName || null,
        logo: logo || null,
        industry: industry || null,
        size: size || null,
        description: description || null,
        contact: contact || {},
        address: address || {},
        socialMedia: socialMedia || {},
        status: status || 'active',
        settings: settings || { workingHours: { start: '09:00', end: '18:00' }, timezone: 'UTC', currency: 'USD' },
        createdById: req.user?.userId || null
      }
    });

    res.status(201).json({
      success: true,
      message: 'Organization created successfully',
      data: { organization: withCompat(organization) }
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
    const pageNum = parseInt(page) || 1;
    const limitNum = parseInt(limit) || 10;

    const where = {};
    if (status) where.status = status;

    const [organizations, total] = await Promise.all([
      prisma.organization.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        take: limitNum,
        skip: (pageNum - 1) * limitNum
      }),
      prisma.organization.count({ where })
    ]);

    res.status(200).json({
      success: true,
      data: {
        organizations: withCompat(organizations),
        pagination: {
          page: pageNum,
          limit: limitNum,
          total,
          pages: Math.ceil(total / limitNum)
        }
      }
    });
  } catch (error) {
    console.error('❌ Get Organizations Error:', error.message);
    const pageNum = parseInt(req.query?.page) || 1;
    const limitNum = parseInt(req.query?.limit) || 10;
    res.status(500).json({
      success: false,
      error: 'Failed to fetch organizations',
      data: {
        organizations: [],
        pagination: { page: pageNum, limit: limitNum, total: 0, pages: 0 }
      }
    });
  }
};

// Get Organization by ID
const getOrganizationById = async (req, res) => {
  try {
    const organization = await prisma.organization.findUnique({
      where: { id: req.params.id }
    });

    if (!organization) {
      return res.status(404).json({
        success: false,
        error: 'Organization not found'
      });
    }

    res.status(200).json({
      success: true,
      data: { organization: withCompat(organization) }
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
    const allowed = ['name', 'code', 'legalName', 'logo', 'industry', 'size', 'description', 'contact', 'address', 'socialMedia', 'status', 'settings'];
    const data = {};
    for (const key of allowed) {
      if (req.body[key] !== undefined) {
        data[key] = key === 'code' ? String(req.body[key]).toUpperCase().trim() : req.body[key];
      }
    }

    const organization = await prisma.organization.update({
      where: { id: req.params.id },
      data
    });

    res.status(200).json({
      success: true,
      message: 'Organization updated successfully',
      data: { organization: withCompat(organization) }
    });
  } catch (error) {
    if (error.code === 'P2025') {
      return res.status(404).json({ success: false, error: 'Organization not found' });
    }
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
    await prisma.organization.delete({
      where: { id: req.params.id }
    });

    res.status(200).json({
      success: true,
      message: 'Organization deleted successfully'
    });
  } catch (error) {
    if (error.code === 'P2025') {
      return res.status(404).json({ success: false, error: 'Organization not found' });
    }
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

    const organization = await prisma.organization.update({
      where: { id: req.params.id },
      data: { status }
    });

    res.status(200).json({
      success: true,
      message: `Organization ${status} successfully`,
      data: { organization: withCompat(organization) }
    });
  } catch (error) {
    if (error.code === 'P2025') {
      return res.status(404).json({ success: false, error: 'Organization not found' });
    }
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
