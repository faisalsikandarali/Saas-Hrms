const { prisma, withCompat, getTenantOrg } = require('../config/prisma');

// Create Department
const createDepartment = async (req, res) => {
  try {
    const {
      name, code, organization, organizationId, branch, branchId,
      description, headOfDepartment, headOfDepartmentId, contact, location, status, budget
    } = req.body;

    const orgId = getTenantOrg(req) || organizationId || organization;

    const department = await prisma.department.create({
      data: {
        name: name?.trim(),
        code: (code || `DEPT-${Date.now().toString(36)}`).toUpperCase().trim(),
        organizationId: orgId,
        branchId: branchId || branch,
        description: description || null,
        headOfDepartmentId: headOfDepartmentId || headOfDepartment || null,
        contact: contact || {},
        location: location || {},
        status: status || 'active',
        budget: budget || { annual: 0, allocated: 0, spent: 0 },
        createdById: req.user?.userId || null
      },
      include: {
        organization: { select: { id: true, name: true } },
        branch: { select: { id: true, name: true } }
      }
    });

    res.status(201).json({
      success: true,
      message: 'Department created successfully',
      data: { department: withCompat(department) }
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
  const pageNum = parseInt(req.query?.page) || 1;
  const limitNum = parseInt(req.query?.limit) || 10;
  try {
    const { organization, branch, status } = req.query;
    const where = {};
    const tenantOrg = getTenantOrg(req);
    if (tenantOrg) {
      where.organizationId = tenantOrg;
    } else if (organization) {
      where.organizationId = organization;
    }
    if (branch) where.branchId = branch;
    if (status) where.status = status;

    const [departments, total] = await Promise.all([
      prisma.department.findMany({
        where,
        include: {
          organization: { select: { id: true, name: true } },
          branch: { select: { id: true, name: true } }
        },
        orderBy: { createdAt: 'desc' },
        take: limitNum,
        skip: (pageNum - 1) * limitNum
      }),
      prisma.department.count({ where })
    ]);

    res.status(200).json({
      success: true,
      data: {
        departments: withCompat(departments),
        pagination: {
          page: pageNum,
          limit: limitNum,
          total,
          pages: Math.ceil(total / limitNum)
        }
      }
    });
  } catch (error) {
    console.error('❌ Get Departments Error:', error.message);
    res.status(200).json({
      success: true,
      data: {
        departments: [],
        pagination: { page: pageNum, limit: limitNum, total: 0, pages: 0 }
      }
    });
  }
};

// Get Department by ID
const getDepartmentById = async (req, res) => {
  try {
    const department = await prisma.department.findUnique({
      where: { id: req.params.id },
      include: {
        organization: { select: { id: true, name: true } },
        branch: { select: { id: true, name: true } }
      }
    });

    if (!department) {
      return res.status(404).json({
        success: false,
        error: 'Department not found'
      });
    }

    res.status(200).json({
      success: true,
      data: { department: withCompat(department) }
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
    const allowed = ['name', 'code', 'description', 'contact', 'location', 'status', 'budget'];
    const data = {};
    for (const key of allowed) {
      if (req.body[key] !== undefined) {
        data[key] = key === 'code' ? String(req.body[key]).toUpperCase().trim() : req.body[key];
      }
    }
    if (req.body.organization || req.body.organizationId) {
      data.organizationId = req.body.organizationId || req.body.organization;
    }
    if (req.body.branch || req.body.branchId) {
      data.branchId = req.body.branchId || req.body.branch;
    }
    if (req.body.headOfDepartment !== undefined || req.body.headOfDepartmentId !== undefined) {
      data.headOfDepartmentId = req.body.headOfDepartmentId || req.body.headOfDepartment || null;
    }

    const department = await prisma.department.update({
      where: { id: req.params.id },
      data,
      include: {
        organization: { select: { id: true, name: true } },
        branch: { select: { id: true, name: true } }
      }
    });

    res.status(200).json({
      success: true,
      message: 'Department updated successfully',
      data: { department: withCompat(department) }
    });
  } catch (error) {
    if (error.code === 'P2025') {
      return res.status(404).json({ success: false, error: 'Department not found' });
    }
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
    await prisma.department.delete({
      where: { id: req.params.id }
    });

    res.status(200).json({
      success: true,
      message: 'Department deleted successfully'
    });
  } catch (error) {
    if (error.code === 'P2025') {
      return res.status(404).json({ success: false, error: 'Department not found' });
    }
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
    const department = await prisma.department.update({
      where: { id: req.params.id },
      data: { status }
    });

    res.status(200).json({
      success: true,
      message: `Department ${status} successfully`,
      data: { department: withCompat(department) }
    });
  } catch (error) {
    if (error.code === 'P2025') {
      return res.status(404).json({ success: false, error: 'Department not found' });
    }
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
