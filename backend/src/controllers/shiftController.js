const { prisma, withCompat, getTenantOrg } = require('../config/prisma');

// Create Shift
const createShift = async (req, res) => {
  try {
    const orgId = getTenantOrg(req) || req.body.organizationId || req.body.organization;
    const {
      name, code, description, startTime, endTime, gracePeriod, breakDuration,
      breakStart, breakEnd, workingHours, overtimeRules, flexibleHours, shiftType,
      workingDays, rotation, assignedEmployees, assignedTeams, assignedDepartments,
      attendanceRules, holidayOverride, location, branch, branchId, isDefault, status
    } = req.body;

    const shift = await prisma.shift.create({
      data: {
        name: name?.trim(),
        code: (code || `SH-${Date.now().toString(36)}`).toUpperCase().trim(),
        description: description || null,
        organizationId: orgId,
        startTime: startTime || '09:00',
        endTime: endTime || '18:00',
        gracePeriod: gracePeriod !== undefined ? Number(gracePeriod) : 15,
        breakDuration: breakDuration !== undefined ? Number(breakDuration) : 60,
        breakStart: breakStart || null,
        breakEnd: breakEnd || null,
        workingHours: Number(workingHours) || 9,
        overtimeRules: overtimeRules || { enabled: true, afterHours: 8, rate: 1.5, doubleOvertimeAfter: 12, doubleOvertimeRate: 2.0 },
        flexibleHours: flexibleHours || { enabled: false },
        shiftType: shiftType || 'regular',
        workingDays: workingDays || ['monday', 'tuesday', 'wednesday', 'thursday', 'friday'],
        rotation: rotation || { enabled: false },
        assignedEmployees: assignedEmployees || [],
        assignedTeams: assignedTeams || [],
        assignedDepartments: assignedDepartments || [],
        attendanceRules: attendanceRules || { lateArrivalThreshold: 15, earlyDepartureThreshold: 15 },
        holidayOverride: holidayOverride || 'regular',
        location: location || null,
        branchId: branchId || branch || null,
        isDefault: Boolean(isDefault),
        status: status || 'active',
        createdById: req.user?.userId || null
      },
      include: { organization: { select: { id: true, name: true } } }
    });

    res.status(201).json({
      success: true,
      message: 'Shift created successfully',
      data: { shift: withCompat(shift) }
    });
  } catch (error) {
    console.error('❌ Create Shift Error:', error.message);
    res.status(500).json({
      success: false,
      error: 'Failed to create shift',
      details: error.message
    });
  }
};

// Get All Shifts
const getAllShifts = async (req, res) => {
  try {
    const { organization, branch, shiftType, status, page = 1, limit = 10 } = req.query;
    const pageNum = parseInt(page) || 1;
    const limitNum = parseInt(limit) || 10;

    const where = {};
    const tenantOrg = getTenantOrg(req);
    if (tenantOrg) where.organizationId = tenantOrg;
    else if (organization) where.organizationId = organization;
    if (branch) where.branchId = branch;
    if (shiftType) where.shiftType = shiftType;
    if (status) where.status = status;

    const [shifts, total] = await Promise.all([
      prisma.shift.findMany({
        where,
        include: { organization: { select: { id: true, name: true } } },
        orderBy: { createdAt: 'desc' },
        take: limitNum,
        skip: (pageNum - 1) * limitNum
      }),
      prisma.shift.count({ where })
    ]);

    res.status(200).json({
      success: true,
      data: {
        shifts: withCompat(shifts),
        pagination: {
          page: pageNum,
          limit: limitNum,
          total,
          pages: Math.ceil(total / limitNum)
        }
      }
    });
  } catch (error) {
    console.error('❌ Get Shifts Error:', error.message);
    res.status(500).json({
      success: false,
      error: 'Failed to get shifts',
      details: error.message
    });
  }
};

// Get Shift by ID
const getShiftById = async (req, res) => {
  try {
    const shift = await prisma.shift.findUnique({
      where: { id: req.params.id },
      include: { organization: { select: { id: true, name: true } } }
    });

    if (!shift) {
      return res.status(404).json({ success: false, error: 'Shift not found' });
    }

    res.status(200).json({
      success: true,
      data: { shift: withCompat(shift) }
    });
  } catch (error) {
    console.error('❌ Get Shift Error:', error.message);
    res.status(500).json({
      success: false,
      error: 'Failed to get shift',
      details: error.message
    });
  }
};

// Update Shift
const updateShift = async (req, res) => {
  try {
    const allowed = [
      'name', 'code', 'description', 'startTime', 'endTime', 'gracePeriod',
      'breakDuration', 'breakStart', 'breakEnd', 'workingHours', 'overtimeRules',
      'flexibleHours', 'shiftType', 'workingDays', 'rotation', 'assignedEmployees',
      'assignedTeams', 'assignedDepartments', 'attendanceRules', 'holidayOverride',
      'location', 'isDefault', 'status'
    ];
    const data = { updatedById: req.user?.userId || null };
    for (const k of allowed) {
      if (req.body[k] !== undefined) data[k] = req.body[k];
    }

    const shift = await prisma.shift.update({
      where: { id: req.params.id },
      data,
      include: { organization: { select: { id: true, name: true } } }
    });

    res.status(200).json({
      success: true,
      message: 'Shift updated successfully',
      data: { shift: withCompat(shift) }
    });
  } catch (error) {
    if (error.code === 'P2025') {
      return res.status(404).json({ success: false, error: 'Shift not found' });
    }
    console.error('❌ Update Shift Error:', error.message);
    res.status(500).json({
      success: false,
      error: 'Failed to update shift',
      details: error.message
    });
  }
};

// Delete Shift
const deleteShift = async (req, res) => {
  try {
    await prisma.shift.delete({ where: { id: req.params.id } });
    res.status(200).json({ success: true, message: 'Shift deleted successfully' });
  } catch (error) {
    if (error.code === 'P2025') {
      return res.status(404).json({ success: false, error: 'Shift not found' });
    }
    console.error('❌ Delete Shift Error:', error.message);
    res.status(500).json({
      success: false,
      error: 'Failed to delete shift',
      details: error.message
    });
  }
};

// Toggle Shift Status
const toggleShiftStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const shift = await prisma.shift.update({
      where: { id: req.params.id },
      data: { status }
    });

    res.status(200).json({
      success: true,
      message: `Shift ${status} successfully`,
      data: { shift: withCompat(shift) }
    });
  } catch (error) {
    if (error.code === 'P2025') {
      return res.status(404).json({ success: false, error: 'Shift not found' });
    }
    console.error('❌ Toggle Shift Status Error:', error.message);
    res.status(500).json({
      success: false,
      error: 'Failed to toggle shift status',
      details: error.message
    });
  }
};

// Assign Employee to Shift
const assignEmployee = async (req, res) => {
  try {
    const { employeeId } = req.body;
    const shift = await prisma.shift.findUnique({ where: { id: req.params.id } });
    if (!shift) return res.status(404).json({ success: false, error: 'Shift not found' });

    const list = Array.isArray(shift.assignedEmployees) ? [...shift.assignedEmployees] : [];
    if (!list.includes(employeeId)) list.push(employeeId);

    const updated = await prisma.shift.update({
      where: { id: shift.id },
      data: { assignedEmployees: list }
    });

    res.status(200).json({
      success: true,
      message: 'Employee assigned to shift successfully',
      data: { shift: withCompat(updated) }
    });
  } catch (error) {
    console.error('❌ Assign Employee Error:', error.message);
    res.status(500).json({ success: false, error: 'Failed to assign employee to shift', details: error.message });
  }
};

// Remove Employee from Shift
const removeEmployee = async (req, res) => {
  try {
    const { employeeId } = req.body;
    const shift = await prisma.shift.findUnique({ where: { id: req.params.id } });
    if (!shift) return res.status(404).json({ success: false, error: 'Shift not found' });

    const list = (Array.isArray(shift.assignedEmployees) ? shift.assignedEmployees : []).filter(id => id !== employeeId);
    const updated = await prisma.shift.update({
      where: { id: shift.id },
      data: { assignedEmployees: list }
    });

    res.status(200).json({
      success: true,
      message: 'Employee removed from shift successfully',
      data: { shift: withCompat(updated) }
    });
  } catch (error) {
    console.error('❌ Remove Employee Error:', error.message);
    res.status(500).json({ success: false, error: 'Failed to remove employee from shift', details: error.message });
  }
};

// Assign Team to Shift
const assignTeam = async (req, res) => {
  try {
    const { teamId } = req.body;
    const shift = await prisma.shift.findUnique({ where: { id: req.params.id } });
    if (!shift) return res.status(404).json({ success: false, error: 'Shift not found' });

    const list = Array.isArray(shift.assignedTeams) ? [...shift.assignedTeams] : [];
    if (!list.includes(teamId)) list.push(teamId);

    const updated = await prisma.shift.update({
      where: { id: shift.id },
      data: { assignedTeams: list }
    });

    res.status(200).json({
      success: true,
      message: 'Team assigned to shift successfully',
      data: { shift: withCompat(updated) }
    });
  } catch (error) {
    console.error('❌ Assign Team Error:', error.message);
    res.status(500).json({ success: false, error: 'Failed to assign team to shift', details: error.message });
  }
};

// Remove Team from Shift
const removeTeam = async (req, res) => {
  try {
    const { teamId } = req.body;
    const shift = await prisma.shift.findUnique({ where: { id: req.params.id } });
    if (!shift) return res.status(404).json({ success: false, error: 'Shift not found' });

    const list = (Array.isArray(shift.assignedTeams) ? shift.assignedTeams : []).filter(id => id !== teamId);
    const updated = await prisma.shift.update({
      where: { id: shift.id },
      data: { assignedTeams: list }
    });

    res.status(200).json({
      success: true,
      message: 'Team removed from shift successfully',
      data: { shift: withCompat(updated) }
    });
  } catch (error) {
    console.error('❌ Remove Team Error:', error.message);
    res.status(500).json({ success: false, error: 'Failed to remove team from shift', details: error.message });
  }
};

// Update Overtime Rules
const updateOvertimeRules = async (req, res) => {
  try {
    const { overtimeRules } = req.body;
    const shift = await prisma.shift.update({
      where: { id: req.params.id },
      data: { overtimeRules }
    });

    res.status(200).json({
      success: true,
      message: 'Overtime rules updated successfully',
      data: { shift: withCompat(shift) }
    });
  } catch (error) {
    if (error.code === 'P2025') return res.status(404).json({ success: false, error: 'Shift not found' });
    console.error('❌ Update Overtime Rules Error:', error.message);
    res.status(500).json({ success: false, error: 'Failed to update overtime rules', details: error.message });
  }
};

// Update Attendance Rules
const updateAttendanceRules = async (req, res) => {
  try {
    const { attendanceRules } = req.body;
    const shift = await prisma.shift.update({
      where: { id: req.params.id },
      data: { attendanceRules }
    });

    res.status(200).json({
      success: true,
      message: 'Attendance rules updated successfully',
      data: { shift: withCompat(shift) }
    });
  } catch (error) {
    if (error.code === 'P2025') return res.status(404).json({ success: false, error: 'Shift not found' });
    console.error('❌ Update Attendance Rules Error:', error.message);
    res.status(500).json({ success: false, error: 'Failed to update attendance rules', details: error.message });
  }
};

module.exports = {
  createShift,
  getAllShifts,
  getShiftById,
  updateShift,
  deleteShift,
  toggleShiftStatus,
  assignEmployee,
  removeEmployee,
  assignTeam,
  removeTeam,
  updateOvertimeRules,
  updateAttendanceRules
};
