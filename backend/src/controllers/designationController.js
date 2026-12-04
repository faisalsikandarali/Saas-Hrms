const { prisma, withCompat, getTenantOrg } = require('../config/prisma');

// Create Designation
const createDesignation = async (req, res) => {
  try {
    const {
      title, code, organization, organizationId, department, departmentId,
      level, description, responsibilities, requirements, salaryRange, reportingTo, reportingToId, status
    } = req.body;

    const orgId = getTenantOrg(req) || organizationId || organization;
    let deptId = departmentId || department;
    if (!deptId && orgId) {
      const firstDept = await prisma.department.findFirst({
        where: { organizationId: orgId },
        select: { id: true }
      });
      deptId = firstDept?.id || null;
    }
    if (!deptId) {
      return res.status(400).json({
        success: false,
        error: 'Department is required to create a designation'
      });
    }

    const designation = await prisma.designation.create({
      data: {
        title: title?.trim(),
        code: (code || `DES-${Date.now().toString(36)}`).toUpperCase().trim(),
        organizationId: orgId,
        departmentId: deptId,
        level: String(level || 'entry_level'),
        description: description || null,
        responsibilities: responsibilities || [],
        requirements: requirements || [],
        salaryRange: salaryRange || { min: 0, max: 0, currency: 'USD' },
        reportingToId: reportingToId || reportingTo || null,
        status: status || 'active',
        createdById: req.user?.userId || null
      },
      include: {
        organization: { select: { id: true, name: true } },
        department: { select: { id: true, name: true } },
        reportingTo: { select: { id: true, title: true } }
      }
    });

    res.status(201).json({
      success: true,
      message: 'Designation created successfully',
      data: { designation: withCompat(designation) }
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
  const pageNum = parseInt(req.query?.page) || 1;
  const limitNum = parseInt(req.query?.limit) || 10;
  try {
    const { organization, department, level, status } = req.query;
    const where = {};
    const tenantOrg = getTenantOrg(req);
    if (tenantOrg) {
      where.organizationId = tenantOrg;
    } else if (organization) {
      where.organizationId = organization;
    }
    if (department) where.departmentId = department;
    if (level) where.level = level;
    if (status) where.status = status;

    const [designations, total] = await Promise.all([
      prisma.designation.findMany({
        where,
        include: {
          organization: { select: { id: true, name: true } },
          department: { select: { id: true, name: true } },
          reportingTo: { select: { id: true, title: true } }
        },
        orderBy: { createdAt: 'desc' },
        take: limitNum,
        skip: (pageNum - 1) * limitNum
      }),
      prisma.designation.count({ where })
    ]);

    res.status(200).json({
      success: true,
      data: {
        designations: withCompat(designations),
        pagination: {
          page: pageNum,
          limit: limitNum,
          total,
          pages: Math.ceil(total / limitNum)
        }
      }
    });
  } catch (error) {
    console.error('❌ Get Designations Error:', error.message);
    res.status(200).json({
      success: true,
      data: {
        designations: [],
        pagination: { page: pageNum, limit: limitNum, total: 0, pages: 0 }
      }
    });
  }
};

// Get Designation by ID
const getDesignationById = async (req, res) => {
  try {
    const designation = await prisma.designation.findUnique({
      where: { id: req.params.id },
      include: {
        organization: { select: { id: true, name: true } },
        department: { select: { id: true, name: true } },
        reportingTo: { select: { id: true, title: true } }
      }
    });

    if (!designation) {
      return res.status(404).json({
        success: false,
        error: 'Designation not found'
      });
    }

    res.status(200).json({
      success: true,
      data: { designation: withCompat(designation) }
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
    const allowed = ['title', 'code', 'level', 'description', 'responsibilities', 'requirements', 'salaryRange', 'status'];
    const data = {};
    for (const key of allowed) {
      if (req.body[key] !== undefined) {
        data[key] = key === 'code' ? String(req.body[key]).toUpperCase().trim() : req.body[key];
      }
    }
    if (req.body.organization || req.body.organizationId) {
      data.organizationId = req.body.organizationId || req.body.organization;
    }
    if (req.body.department || req.body.departmentId) {
      data.departmentId = req.body.departmentId || req.body.department;
    }
    if (req.body.reportingTo !== undefined || req.body.reportingToId !== undefined) {
      data.reportingToId = req.body.reportingToId || req.body.reportingTo || null;
    }

    const designation = await prisma.designation.update({
      where: { id: req.params.id },
      data,
      include: {
        organization: { select: { id: true, name: true } },
        department: { select: { id: true, name: true } },
        reportingTo: { select: { id: true, title: true } }
      }
    });

    res.status(200).json({
      success: true,
      message: 'Designation updated successfully',
      data: { designation: withCompat(designation) }
    });
  } catch (error) {
    if (error.code === 'P2025') {
      return res.status(404).json({ success: false, error: 'Designation not found' });
    }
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
    await prisma.designation.delete({
      where: { id: req.params.id }
    });

    res.status(200).json({
      success: true,
      message: 'Designation deleted successfully'
    });
  } catch (error) {
    if (error.code === 'P2025') {
      return res.status(404).json({ success: false, error: 'Designation not found' });
    }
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
    const designation = await prisma.designation.update({
      where: { id: req.params.id },
      data: { status }
    });

    res.status(200).json({
      success: true,
      message: `Designation ${status} successfully`,
      data: { designation: withCompat(designation) }
    });
  } catch (error) {
    if (error.code === 'P2025') {
      return res.status(404).json({ success: false, error: 'Designation not found' });
    }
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
