const bcrypt = require('bcryptjs');
const { prisma, withCompat, getTenantOrg } = require('../config/prisma');

const EMPLOYEE_INCLUDE = {
  organization: { select: { id: true, name: true } },
  branch: { select: { id: true, name: true } },
  department: { select: { id: true, name: true } },
  team: { select: { id: true, name: true } },
  designation: { select: { id: true, title: true } },
  user: { select: { id: true, name: true, email: true, avatar: true } },
  reportingManager: { select: { id: true, firstName: true, lastName: true, email: true } }
};

function buildEmployeeData(body, userId, isCreate = false) {
  const data = {};
  const scalarFields = [
    'employeeId', 'firstName', 'lastName', 'profilePhoto', 'gender',
    'email', 'phone', 'employmentType', 'employmentStatus', 'notes', 'status'
  ];
  for (const f of scalarFields) {
    if (body[f] !== undefined) {
      if (f === 'employeeId') data[f] = String(body[f]).toUpperCase().trim();
      else if (f === 'email') data[f] = String(body[f]).toLowerCase().trim();
      else data[f] = body[f];
    }
  }
  if (body.dateOfBirth !== undefined) data.dateOfBirth = new Date(body.dateOfBirth);
  if (body.joiningDate !== undefined) data.joiningDate = new Date(body.joiningDate);

  const jsonFields = [
    'address', 'emergencyContact', 'probationPeriod', 'salary',
    'workSchedule', 'skills', 'certifications', 'qualifications',
    'experience', 'documents', 'performanceReviews', 'leaveBalance',
    'attendanceSummary', 'biometricData'
  ];
  for (const jf of jsonFields) {
    if (body[jf] !== undefined) data[jf] = body[jf];
  }

  if (body.organizationId || body.organization) data.organizationId = body.organizationId || body.organization;
  if (body.branchId || body.branch) data.branchId = body.branchId || body.branch;
  if (body.departmentId || body.department) data.departmentId = body.departmentId || body.department;
  if (body.teamId !== undefined || body.team !== undefined) data.teamId = body.teamId || body.team || null;
  if (body.designationId !== undefined || body.designation !== undefined) data.designationId = body.designationId || body.designation || null;
  if (body.userId !== undefined || body.user !== undefined) data.userId = body.userId || body.user || null;
  if (body.reportingManagerId !== undefined || body.reportingManager !== undefined) {
    data.reportingManagerId = body.reportingManagerId || body.reportingManager || null;
  }

  if (isCreate) {
    data.createdById = userId || null;
    data.probationPeriod = data.probationPeriod || { startDate: null, endDate: null, completed: false };
    data.salary = data.salary || { basic: 0, allowances: 0, deductions: 0, currency: 'USD' };
    data.workSchedule = data.workSchedule || { shift: 'morning', workingDays: [], workingHours: { start: '09:00', end: '18:00' } };
    data.skills = data.skills || [];
    data.certifications = data.certifications || [];
    data.qualifications = data.qualifications || [];
    data.experience = data.experience || [];
    data.documents = data.documents || { cnic: {}, contract: {}, degree: {}, certificates: [], resume: {}, otherDocuments: [] };
    data.performanceReviews = data.performanceReviews || [];
    data.leaveBalance = data.leaveBalance || { annual: 0, sick: 0, casual: 0, carryForward: 0 };
    data.attendanceSummary = data.attendanceSummary || { totalDays: 0, presentDays: 0, absentDays: 0, lateDays: 0, halfDays: 0 };
    data.biometricData = data.biometricData || { isEnrolled: false, sampleCount: 0, faceEncodings: [], templateVector: [], qualityScore: 0 };
  } else {
    data.updatedById = userId || null;
  }

  return data;
}

// Create Employee
const createEmployee = async (req, res) => {
  try {
    const body = { ...req.body };
    const tenantOrg = getTenantOrg(req);
    if (tenantOrg) body.organization = tenantOrg;

    const orgId = body.organizationId || body.organization;
    const deptId = body.departmentId || body.department;

    // Auto-link or create User account if not explicitly passed
    let userId = body.userId || body.user || null;
    if (!userId && body.email) {
      const cleanEmail = body.email.toLowerCase().trim();
      let existingUser = await prisma.user.findUnique({ where: { email: cleanEmail } });
      if (!existingUser) {
        const hashedPassword = await bcrypt.hash(body.password || 'Employee@123', await bcrypt.genSalt(10));
        existingUser = await prisma.user.create({
          data: {
            name: `${body.firstName || ''} ${body.lastName || ''}`.trim() || 'Employee',
            email: cleanEmail,
            password: hashedPassword,
            phone: body.phone || '',
            role: 'employee',
            organizationId: orgId,
            departmentId: deptId || null,
            isActive: true
          }
        });
      }
      userId = existingUser.id;
    }

    const data = buildEmployeeData({ ...body, userId }, req.user.userId, true);

    const employee = await prisma.employee.create({
      data,
      include: EMPLOYEE_INCLUDE
    });

    res.status(201).json({
      success: true,
      message: 'Employee created successfully',
      data: { employee: withCompat(employee) }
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

    const pageNum = parseInt(page) || 1;
    const limitNum = parseInt(limit) || 10;

    const where = {};
    const tenantOrg = getTenantOrg(req);
    if (tenantOrg) where.organizationId = tenantOrg;
    else if (organization) where.organizationId = organization;

    if (branch) where.branchId = branch;
    if (department) where.departmentId = department;
    if (team) where.teamId = team;
    if (designation) where.designationId = designation;
    if (employmentType) where.employmentType = employmentType;
    if (employmentStatus) where.employmentStatus = employmentStatus;
    if (status) where.status = status;

    const [employees, total] = await Promise.all([
      prisma.employee.findMany({
        where,
        include: EMPLOYEE_INCLUDE,
        orderBy: { createdAt: 'desc' },
        take: limitNum,
        skip: (pageNum - 1) * limitNum
      }),
      prisma.employee.count({ where })
    ]);

    res.status(200).json({
      success: true,
      data: {
        employees: withCompat(employees),
        pagination: {
          page: pageNum,
          limit: limitNum,
          total,
          pages: Math.ceil(total / limitNum)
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
    const where = { id: req.params.id };
    const tenantOrg = getTenantOrg(req);
    if (tenantOrg) where.organizationId = tenantOrg;

    const employee = await prisma.employee.findFirst({
      where,
      include: EMPLOYEE_INCLUDE
    });

    if (!employee) {
      return res.status(404).json({
        success: false,
        error: 'Employee not found'
      });
    }

    res.status(200).json({
      success: true,
      data: { employee: withCompat(employee) }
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
    const where = { id: req.params.id };
    const tenantOrg = getTenantOrg(req);
    if (tenantOrg) where.organizationId = tenantOrg;

    const existing = await prisma.employee.findFirst({ where });
    if (!existing) {
      return res.status(404).json({
        success: false,
        error: 'Employee not found'
      });
    }

    const body = { ...req.body };
    if (tenantOrg) {
      delete body.organization;
      delete body.organizationId;
    }

    const data = buildEmployeeData(body, req.user.userId, false);

    const employee = await prisma.employee.update({
      where: { id: existing.id },
      data,
      include: EMPLOYEE_INCLUDE
    });

    res.status(200).json({
      success: true,
      message: 'Employee updated successfully',
      data: { employee: withCompat(employee) }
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
    const where = { id: req.params.id };
    const tenantOrg = getTenantOrg(req);
    if (tenantOrg) where.organizationId = tenantOrg;

    const existing = await prisma.employee.findFirst({ where });
    if (!existing) {
      return res.status(404).json({
        success: false,
        error: 'Employee not found'
      });
    }

    await prisma.employee.delete({ where: { id: existing.id } });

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

    const where = { id: req.params.id };
    const tenantOrg = getTenantOrg(req);
    if (tenantOrg) where.organizationId = tenantOrg;

    const existing = await prisma.employee.findFirst({ where });
    if (!existing) {
      return res.status(404).json({
        success: false,
        error: 'Employee not found'
      });
    }

    const employee = await prisma.employee.update({
      where: { id: existing.id },
      data: { status, updatedById: req.user.userId }
    });

    res.status(200).json({
      success: true,
      message: `Employee ${status} successfully`,
      data: { employee: withCompat(employee) }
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
    const employee = await prisma.employee.findUnique({ where: { id: req.params.id } });
    if (!employee) {
      return res.status(404).json({ success: false, error: 'Employee not found' });
    }

    const skills = Array.isArray(employee.skills) ? [...employee.skills] : [];
    const skillObj = { ...skill, id: skill?.id || Date.now().toString(36), _id: skill?._id || Date.now().toString(36) };
    skills.push(skillObj);

    const updated = await prisma.employee.update({
      where: { id: employee.id },
      data: { skills }
    });

    res.status(200).json({
      success: true,
      message: 'Skill added successfully',
      data: { employee: withCompat(updated) }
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
    const employee = await prisma.employee.findUnique({ where: { id: req.params.id } });
    if (!employee) {
      return res.status(404).json({ success: false, error: 'Employee not found' });
    }

    const skills = (Array.isArray(employee.skills) ? employee.skills : []).filter(
      s => (s.id || s._id)?.toString() !== skillId
    );

    const updated = await prisma.employee.update({
      where: { id: employee.id },
      data: { skills }
    });

    res.status(200).json({
      success: true,
      message: 'Skill removed successfully',
      data: { employee: withCompat(updated) }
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
    const employee = await prisma.employee.findUnique({ where: { id: req.params.id } });
    if (!employee) {
      return res.status(404).json({ success: false, error: 'Employee not found' });
    }

    const certifications = Array.isArray(employee.certifications) ? [...employee.certifications] : [];
    certifications.push({ ...certification, id: Date.now().toString(36) });

    const updated = await prisma.employee.update({
      where: { id: employee.id },
      data: { certifications }
    });

    res.status(200).json({
      success: true,
      message: 'Certification added successfully',
      data: { employee: withCompat(updated) }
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
    const employee = await prisma.employee.findUnique({ where: { id: req.params.id } });
    if (!employee) {
      return res.status(404).json({ success: false, error: 'Employee not found' });
    }

    const docs = employee.documents && typeof employee.documents === 'object'
      ? { ...employee.documents }
      : { cnic: {}, contract: {}, degree: {}, certificates: [], resume: {}, otherDocuments: [] };

    if (documentType === 'cnic') {
      docs.cnic = { ...(docs.cnic || {}), ...documentData };
    } else if (documentType === 'contract') {
      docs.contract = { ...(docs.contract || {}), ...documentData };
    } else if (documentType === 'degree') {
      docs.degree = { ...(docs.degree || {}), ...documentData };
    } else if (documentType === 'resume') {
      docs.resume = { ...(docs.resume || {}), ...documentData };
    } else if (documentType === 'certificate') {
      docs.certificates = [...(docs.certificates || []), documentData];
    } else if (documentType === 'other') {
      docs.otherDocuments = [...(docs.otherDocuments || []), documentData];
    }

    const updated = await prisma.employee.update({
      where: { id: employee.id },
      data: { documents: docs }
    });

    res.status(200).json({
      success: true,
      message: 'Document updated successfully',
      data: { employee: withCompat(updated) }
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
    const employee = await prisma.employee.findUnique({ where: { id: req.params.id } });
    if (!employee) {
      return res.status(404).json({ success: false, error: 'Employee not found' });
    }

    const performanceReviews = Array.isArray(employee.performanceReviews) ? [...employee.performanceReviews] : [];
    performanceReviews.push(review);

    const updated = await prisma.employee.update({
      where: { id: employee.id },
      data: { performanceReviews }
    });

    res.status(200).json({
      success: true,
      message: 'Performance review added successfully',
      data: { employee: withCompat(updated) }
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
    const employee = await prisma.employee.update({
      where: { id: req.params.id },
      data: { teamId: teamId || null, updatedById: req.user.userId },
      include: { team: { select: { id: true, name: true } } }
    });

    res.status(200).json({
      success: true,
      message: 'Team assignment updated successfully',
      data: { employee: withCompat(employee) }
    });
  } catch (error) {
    if (error.code === 'P2025') {
      return res.status(404).json({ success: false, error: 'Employee not found' });
    }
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
    const employee = await prisma.employee.update({
      where: { id: req.params.id },
      data: { designationId: designationId || null, updatedById: req.user.userId },
      include: { designation: { select: { id: true, title: true } } }
    });

    res.status(200).json({
      success: true,
      message: 'Designation updated successfully',
      data: { employee: withCompat(employee) }
    });
  } catch (error) {
    if (error.code === 'P2025') {
      return res.status(404).json({ success: false, error: 'Employee not found' });
    }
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
    const pageNum = parseInt(page) || 1;
    const limitNum = parseInt(limit) || 10;

    const where = {};
    const tenantOrg = getTenantOrg(req);
    if (tenantOrg) where.organizationId = tenantOrg;
    else if (organization) where.organizationId = organization;

    if (department) where.departmentId = department;
    if (employmentStatus) where.employmentStatus = employmentStatus;

    if (search) {
      where.OR = [
        { firstName: { contains: search } },
        { lastName: { contains: search } },
        { email: { contains: search } },
        { employeeId: { contains: search } }
      ];
    }

    const [employees, total] = await Promise.all([
      prisma.employee.findMany({
        where,
        include: {
          organization: { select: { id: true, name: true } },
          department: { select: { id: true, name: true } },
          designation: { select: { id: true, title: true } },
          user: { select: { id: true, name: true, email: true, avatar: true } }
        },
        orderBy: { createdAt: 'desc' },
        take: limitNum,
        skip: (pageNum - 1) * limitNum
      }),
      prisma.employee.count({ where })
    ]);

    res.status(200).json({
      success: true,
      data: {
        employees: withCompat(employees),
        pagination: {
          page: pageNum,
          limit: limitNum,
          total,
          pages: Math.ceil(total / limitNum)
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
      return res.status(400).json({ success: false, error: 'Invalid employee data' });
    }

    const tenantOrg = getTenantOrg(req);
    const results = { success: 0, failed: 0, errors: [] };

    for (const empData of employees) {
      try {
        const item = { ...empData };
        if (tenantOrg) item.organization = tenantOrg;
        const orgId = item.organizationId || item.organization;

        let userId = item.userId || item.user || null;
        if (!userId && item.email) {
          const cleanEmail = item.email.toLowerCase().trim();
          let u = await prisma.user.findUnique({ where: { email: cleanEmail } });
          if (!u) {
            const hashedPassword = await bcrypt.hash(item.password || 'Employee@123', await bcrypt.genSalt(10));
            u = await prisma.user.create({
              data: {
                name: `${item.firstName || ''} ${item.lastName || ''}`.trim() || 'Employee',
                email: cleanEmail,
                password: hashedPassword,
                role: 'employee',
                organizationId: orgId,
                isActive: true
              }
            });
          }
          userId = u.id;
        }

        const data = buildEmployeeData({ ...item, userId }, req.user.userId, true);
        await prisma.employee.create({ data });
        results.success++;
      } catch (err) {
        results.failed++;
        results.errors.push({ employee: empData.employeeId || 'unknown', error: err.message });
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
    const where = {};
    const tenantOrg = getTenantOrg(req);
    if (tenantOrg) where.organizationId = tenantOrg;
    else if (organization) where.organizationId = organization;
    if (department) where.departmentId = department;

    const employees = await prisma.employee.findMany({
      where,
      select: {
        id: true,
        employeeId: true,
        firstName: true,
        lastName: true,
        email: true,
        employmentStatus: true,
        organization: { select: { name: true } },
        department: { select: { name: true } },
        designation: { select: { title: true } }
      }
    });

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
      data: { employees: withCompat(employees), count: employees.length }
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
