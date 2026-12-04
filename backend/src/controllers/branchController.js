const { prisma, withCompat, getTenantOrg } = require('../config/prisma');

// Create Branch
const createBranch = async (req, res) => {
  try {
    const {
      name, code, organization, organizationId, contact, address,
      location, status, headBranch, branchManager, branchManagerId
    } = req.body;

    const orgId = getTenantOrg(req) || organizationId || organization;

    const branch = await prisma.branch.create({
      data: {
        name: name?.trim(),
        code: (code || `BR-${Date.now().toString(36)}`).toUpperCase().trim(),
        organizationId: orgId,
        contact: contact || {},
        address: address || {},
        location: location || { type: 'Point', coordinates: [0, 0] },
        status: status || 'active',
        headBranch: Boolean(headBranch),
        branchManagerId: branchManagerId || branchManager || null,
        createdById: req.user?.userId || null
      },
      include: {
        organization: { select: { id: true, name: true } }
      }
    });

    res.status(201).json({
      success: true,
      message: 'Branch created successfully',
      data: { branch: withCompat(branch) }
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
  const pageNum = parseInt(req.query?.page) || 1;
  const limitNum = parseInt(req.query?.limit) || 10;
  try {
    const { organization, status } = req.query;
    const where = {};
    const tenantOrg = getTenantOrg(req);
    if (tenantOrg) {
      where.organizationId = tenantOrg;
    } else if (organization) {
      where.organizationId = organization;
    }
    if (status) where.status = status;

    const [branches, total] = await Promise.all([
      prisma.branch.findMany({
        where,
        include: {
          organization: { select: { id: true, name: true } }
        },
        orderBy: { createdAt: 'desc' },
        take: limitNum,
        skip: (pageNum - 1) * limitNum
      }),
      prisma.branch.count({ where })
    ]);

    res.status(200).json({
      success: true,
      data: {
        branches: withCompat(branches),
        pagination: {
          page: pageNum,
          limit: limitNum,
          total,
          pages: Math.ceil(total / limitNum)
        }
      }
    });
  } catch (error) {
    console.error('❌ Get Branches Error:', error.message);
    res.status(200).json({
      success: true,
      data: {
        branches: [],
        pagination: { page: pageNum, limit: limitNum, total: 0, pages: 0 }
      }
    });
  }
};

// Get Branch by ID
const getBranchById = async (req, res) => {
  try {
    const branch = await prisma.branch.findUnique({
      where: { id: req.params.id },
      include: {
        organization: { select: { id: true, name: true } }
      }
    });

    if (!branch) {
      return res.status(404).json({
        success: false,
        error: 'Branch not found'
      });
    }

    res.status(200).json({
      success: true,
      data: { branch: withCompat(branch) }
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
    const allowed = ['name', 'code', 'contact', 'address', 'location', 'status', 'headBranch'];
    const data = {};
    for (const key of allowed) {
      if (req.body[key] !== undefined) {
        data[key] = key === 'code' ? String(req.body[key]).toUpperCase().trim() : req.body[key];
      }
    }
    if (req.body.organization || req.body.organizationId) {
      data.organizationId = req.body.organizationId || req.body.organization;
    }
    if (req.body.branchManager !== undefined || req.body.branchManagerId !== undefined) {
      data.branchManagerId = req.body.branchManagerId || req.body.branchManager || null;
    }

    const branch = await prisma.branch.update({
      where: { id: req.params.id },
      data,
      include: { organization: { select: { id: true, name: true } } }
    });

    res.status(200).json({
      success: true,
      message: 'Branch updated successfully',
      data: { branch: withCompat(branch) }
    });
  } catch (error) {
    if (error.code === 'P2025') {
      return res.status(404).json({ success: false, error: 'Branch not found' });
    }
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
    await prisma.branch.delete({
      where: { id: req.params.id }
    });

    res.status(200).json({
      success: true,
      message: 'Branch deleted successfully'
    });
  } catch (error) {
    if (error.code === 'P2025') {
      return res.status(404).json({ success: false, error: 'Branch not found' });
    }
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
    const branch = await prisma.branch.update({
      where: { id: req.params.id },
      data: { status }
    });

    res.status(200).json({
      success: true,
      message: `Branch ${status} successfully`,
      data: { branch: withCompat(branch) }
    });
  } catch (error) {
    if (error.code === 'P2025') {
      return res.status(404).json({ success: false, error: 'Branch not found' });
    }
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
