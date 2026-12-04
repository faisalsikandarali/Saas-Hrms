const NotificationService = require('../services/notificationService');
const { prisma, withCompat, getTenantOrg } = require('../config/prisma');

const ATTENDANCE_INCLUDE = {
  employee: { select: { id: true, firstName: true, lastName: true, email: true, employeeId: true, profilePhoto: true } },
  shift: { select: { id: true, name: true, code: true, startTime: true, endTime: true } },
  organization: { select: { id: true, name: true } },
  branch: { select: { id: true, name: true } },
  department: { select: { id: true, name: true } },
  team: { select: { id: true, name: true } }
};

function enrichAttendance(rec) {
  if (!rec) return rec;
  const out = withCompat(rec);
  const breaks = Array.isArray(out.breaks) ? out.breaks : [];
  out.totalBreakDuration = breaks.reduce((sum, b) => sum + (b.duration || 0), 0);
  return out;
}

// Check In
const checkIn = async (req, res) => {
  try {
    let { employee: employeeId, shift: requestedShiftId, location, device, ip, method, notes, faceImage, time } = req.body;

    if (!employeeId) {
      const emp = await prisma.employee.findFirst({ where: { userId: req.user.userId } });
      if (!emp) {
        return res.status(400).json({ success: false, error: 'Employee profile not found for this user.' });
      }
      employeeId = emp.id;
    }

    const employee = await prisma.employee.findUnique({ where: { id: employeeId } });
    if (!employee) {
      return res.status(404).json({ success: false, error: 'Employee not found' });
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const existingAttendance = await prisma.attendance.findFirst({
      where: { employeeId, date: { gte: today, lt: tomorrow } }
    });

    if (existingAttendance) {
      return res.status(400).json({ success: false, error: 'Already checked in today' });
    }

    let shift = null;
    if (requestedShiftId) {
      shift = await prisma.shift.findUnique({ where: { id: requestedShiftId } });
    }
    if (!shift && employee.workSchedule?.shift) {
      const sName = employee.workSchedule.shift;
      shift = await prisma.shift.findFirst({
        where: {
          organizationId: employee.organizationId,
          OR: [{ name: { contains: sName } }, { code: { contains: sName } }]
        }
      });
    }
    if (!shift && employee.organizationId) {
      shift = await prisma.shift.findFirst({ where: { organizationId: employee.organizationId, isDefault: true } })
           || await prisma.shift.findFirst({ where: { organizationId: employee.organizationId } });
    }
    if (!shift) {
      shift = {
        id: null,
        name: 'Morning Shift',
        startTime: '09:00',
        endTime: '18:00',
        workingHours: 9,
        gracePeriod: 15,
        attendanceRules: { lateArrivalThreshold: 15 }
      };
    }

    let checkInTime = new Date();
    if (time) {
      const [th, tm] = time.split(':');
      if (th !== undefined && tm !== undefined) {
        checkInTime = new Date(today);
        checkInTime.setHours(parseInt(th), parseInt(tm), 0, 0);
      }
    }

    const shiftStartTime = new Date(today);
    const [hours, minutes] = (shift.startTime || '09:00').split(':');
    shiftStartTime.setHours(parseInt(hours), parseInt(minutes), 0, 0);

    const gracePeriod = shift.gracePeriod !== undefined ? shift.gracePeriod : 15;
    const lateMinutes = Math.max(0, Math.floor((checkInTime - shiftStartTime) / 60000) - gracePeriod);
    const isLate = lateMinutes > 0;

    const attendance = await prisma.attendance.create({
      data: {
        employeeId,
        organizationId: employee.organizationId,
        date: today,
        shiftId: shift.id || null,
        checkIn: {
          time: checkInTime,
          location: location || null,
          device: device || null,
          ip: ip || null,
          method: method || (faceImage ? 'face_recognition' : 'manual'),
          notes: notes || null,
          faceImage: faceImage || null
        },
        status: isLate ? 'late' : 'present',
        workingHours: { scheduled: shift.workingHours || 9, actual: 0, net: 0 },
        lateArrival: {
          isLate,
          minutes: lateMinutes,
          threshold: shift.attendanceRules?.lateArrivalThreshold || 15
        },
        overtime: { regular: { minutes: 0, rate: 1.5 }, double: { minutes: 0, rate: 2 }, totalMinutes: 0 },
        breaks: [],
        corrections: [],
        branchId: employee.branchId || null,
        departmentId: employee.departmentId || null,
        teamId: employee.teamId || null,
        createdById: req.user.userId
      },
      include: ATTENDANCE_INCLUDE
    });

    try {
      const hrManagers = await prisma.user.findMany({
        where: { role: { in: ['hr_manager', 'company_admin', 'super_admin'] } },
        select: { id: true }
      });
      const managerIds = hrManagers.map(u => u.id);
      if (managerIds.length > 0) {
        await NotificationService.notifyCheckIn(attendance.id, employeeId, managerIds);
        if (isLate) await NotificationService.notifyLateAttendance(attendance.id, employeeId, managerIds);
      }
    } catch (notifError) {
      console.error('Notification error (non-critical):', notifError.message);
    }

    res.status(201).json({
      success: true,
      message: isLate ? `Checked in successfully (${lateMinutes} minutes late)` : 'Checked in successfully',
      data: {
        attendance: enrichAttendance(attendance),
        checkIn: attendance.checkIn.time,
        isLate,
        lateMinutes
      }
    });
  } catch (error) {
    console.error('❌ Check-in Error:', error.message);
    res.status(500).json({ success: false, error: 'Failed to check in', details: error.message });
  }
};

// Check Out
const checkOut = async (req, res) => {
  try {
    let { employee: employeeId, location, device, ip, method, notes, faceImage, time } = req.body;

    if (!employeeId) {
      const emp = await prisma.employee.findFirst({ where: { userId: req.user.userId } });
      if (!emp) {
        return res.status(400).json({ success: false, error: 'Employee profile not found for this user.' });
      }
      employeeId = emp.id;
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const attendance = await prisma.attendance.findFirst({
      where: { employeeId, date: { gte: today, lt: tomorrow } }
    });

    if (!attendance) {
      return res.status(404).json({ success: false, error: 'No check-in record found for today' });
    }
    if (attendance.checkOut?.time) {
      return res.status(400).json({ success: false, error: 'Already checked out today' });
    }

    let shift = attendance.shiftId ? await prisma.shift.findUnique({ where: { id: attendance.shiftId } }) : null;
    if (!shift) {
      shift = {
        endTime: '18:00',
        workingHours: 9,
        gracePeriod: 15,
        attendanceRules: { earlyDepartureThreshold: 15 },
        overtimeRules: { rate: 1.5, doubleOvertimeRate: 2.0, doubleOvertimeAfter: 2 }
      };
    }

    let checkOutTime = new Date();
    if (time) {
      const [th, tm] = time.split(':');
      if (th !== undefined && tm !== undefined) {
        checkOutTime = new Date(today);
        checkOutTime.setHours(parseInt(th), parseInt(tm), 0, 0);
      }
    }

    const checkInTime = new Date(attendance.checkIn.time);
    const totalMinutes = Math.max(0, Math.floor((checkOutTime - checkInTime) / 60000));
    const breaks = Array.isArray(attendance.breaks) ? attendance.breaks : [];
    const breakMinutes = breaks.reduce((sum, b) => sum + (b.duration || 0), 0);
    const netMinutes = Math.max(0, totalMinutes - breakMinutes);
    const netHours = +(netMinutes / 60).toFixed(2);

    const shiftEndTime = new Date(today);
    const [hours, minutes] = (shift.endTime || '18:00').split(':');
    shiftEndTime.setHours(parseInt(hours), parseInt(minutes), 0, 0);

    const gracePeriod = shift.gracePeriod !== undefined ? shift.gracePeriod : 15;
    const earlyMinutes = Math.max(0, Math.floor((shiftEndTime - checkOutTime) / 60000) - gracePeriod);
    const isEarly = earlyMinutes > 0;

    const scheduledMinutes = (shift.workingHours || 9) * 60;
    const overtimeMinutes = Math.max(0, netMinutes - scheduledMinutes);
    const doubleOvertimeThreshold = (shift.overtimeRules?.doubleOvertimeAfter || 2) * 60;

    let regularOvertime = 0;
    let doubleOvertime = 0;
    if (overtimeMinutes > 0) {
      if (overtimeMinutes > doubleOvertimeThreshold) {
        doubleOvertime = overtimeMinutes - doubleOvertimeThreshold;
        regularOvertime = doubleOvertimeThreshold;
      } else {
        regularOvertime = overtimeMinutes;
      }
    }

    let newStatus = 'present';
    if (attendance.lateArrival?.isLate && isEarly) newStatus = 'half_day';
    else if (attendance.lateArrival?.isLate) newStatus = 'late';
    else if (isEarly) newStatus = 'early_leave';

    const updated = await prisma.attendance.update({
      where: { id: attendance.id },
      data: {
        checkOut: {
          time: checkOutTime,
          location: location || null,
          device: device || null,
          ip: ip || null,
          method: method || (faceImage ? 'face_recognition' : 'manual'),
          notes: notes || null,
          faceImage: faceImage || null
        },
        workingHours: {
          scheduled: shift.workingHours || 9,
          actual: +(totalMinutes / 60).toFixed(2),
          net: netHours
        },
        earlyDeparture: {
          isEarly,
          minutes: earlyMinutes,
          threshold: shift.attendanceRules?.earlyDepartureThreshold || 15
        },
        overtime: {
          regular: { minutes: regularOvertime, rate: shift.overtimeRules?.rate || 1.5 },
          double: { minutes: doubleOvertime, rate: shift.overtimeRules?.doubleOvertimeRate || 2.0 },
          totalMinutes: overtimeMinutes
        },
        status: newStatus,
        updatedById: req.user.userId
      },
      include: ATTENDANCE_INCLUDE
    });

    try {
      const hrManagers = await prisma.user.findMany({
        where: { role: { in: ['hr_manager', 'company_admin', 'super_admin'] } },
        select: { id: true }
      });
      const managerIds = hrManagers.map(u => u.id);
      if (managerIds.length > 0) {
        await NotificationService.notifyCheckOut(updated.id, employeeId, managerIds);
      }
    } catch (notifError) {
      console.error('Notification error (non-critical):', notifError.message);
    }

    res.status(200).json({
      success: true,
      message: 'Checked out successfully',
      data: {
        attendance: enrichAttendance(updated),
        checkOut: updated.checkOut.time
      }
    });
  } catch (error) {
    console.error('❌ Check-out Error:', error.message);
    res.status(500).json({ success: false, error: 'Failed to check out', details: error.message });
  }
};

// Get Attendance Records
const getAttendanceRecords = async (req, res) => {
  try {
    const { employee, organization, department, team, status, startDate, endDate, page = 1, limit = 50 } = req.query;
    const pageNum = parseInt(page) || 1;
    const limitNum = parseInt(limit) || 50;

    const where = {};
    const tenantOrg = getTenantOrg(req);
    if (tenantOrg) where.organizationId = tenantOrg;
    else if (organization) where.organizationId = organization;

    if (req.user && req.user.role === 'employee') {
      const myEmp = await prisma.employee.findFirst({ where: { userId: req.user.userId } });
      if (myEmp) where.employeeId = myEmp.id;
    } else if (employee) {
      where.employeeId = employee;
    }

    if (department) where.departmentId = department;
    if (team) where.teamId = team;
    if (status && status !== 'all') where.status = status;

    if (startDate && endDate) {
      const start = new Date(startDate);
      start.setHours(0, 0, 0, 0);
      const end = new Date(endDate);
      end.setHours(23, 59, 59, 999);
      where.date = { gte: start, lte: end };
    } else if (startDate) {
      const start = new Date(startDate);
      start.setHours(0, 0, 0, 0);
      const end = new Date(startDate);
      end.setHours(23, 59, 59, 999);
      where.date = { gte: start, lte: end };
    }

    const [records, total] = await Promise.all([
      prisma.attendance.findMany({
        where,
        include: ATTENDANCE_INCLUDE,
        orderBy: [{ date: 'desc' }, { createdAt: 'desc' }],
        take: limitNum,
        skip: (pageNum - 1) * limitNum
      }),
      prisma.attendance.count({ where })
    ]);

    const compatRecords = records.map(enrichAttendance);

    res.status(200).json({
      success: true,
      data: {
        attendanceRecords: compatRecords,
        attendance: compatRecords,
        pagination: {
          page: pageNum,
          limit: limitNum,
          total,
          pages: Math.ceil(total / limitNum)
        }
      }
    });
  } catch (error) {
    console.error('❌ Get Attendance Records Error:', error.message);
    res.status(500).json({ success: false, error: 'Failed to get attendance records', details: error.message });
  }
};

// Get Today's Live Status
const getTodayStatus = async (req, res) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const employee = await prisma.employee.findFirst({ where: { userId: req.user.userId } });
    if (!employee) {
      return res.status(200).json({
        success: true,
        data: { isCheckedIn: false, checkIn: null, checkOut: null, attendance: null }
      });
    }

    const attendance = await prisma.attendance.findFirst({
      where: { employeeId: employee.id, date: { gte: today, lt: tomorrow } },
      include: ATTENDANCE_INCLUDE
    });

    const isCheckedIn = !!(attendance && attendance.checkIn?.time && !attendance.checkOut?.time);

    res.status(200).json({
      success: true,
      data: {
        isCheckedIn,
        checkIn: attendance?.checkIn?.time || null,
        checkOut: attendance?.checkOut?.time || null,
        attendance: enrichAttendance(attendance) || null,
        employee: {
          employeeId: employee.employeeId,
          fullName: `${employee.firstName} ${employee.lastName}`,
          id: employee.id
        }
      }
    });
  } catch (error) {
    console.error('❌ Get Today Status Error:', error.message);
    res.status(500).json({ success: false, error: 'Failed to get today status', details: error.message });
  }
};

// Get Today's Attendance Summary
const getAttendanceSummary = async (req, res) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const where = { date: { gte: today, lt: tomorrow } };
    const empWhere = { status: 'active' };
    const tenantOrg = getTenantOrg(req);
    if (tenantOrg) {
      where.organizationId = tenantOrg;
      empWhere.organizationId = tenantOrg;
    }

    const [records, totalEmployees] = await Promise.all([
      prisma.attendance.findMany({ where }),
      prisma.employee.count({ where: empWhere })
    ]);

    const present = records.filter(r => r.status === 'present').length;
    const late = records.filter(r => r.status === 'late').length;
    const halfDay = records.filter(r => r.status === 'half_day').length;
    const earlyLeave = records.filter(r => r.status === 'early_leave').length;
    const onLeave = records.filter(r => r.status === 'on_leave').length;
    const absent = Math.max(0, totalEmployees - (present + late + halfDay + earlyLeave + onLeave));

    const totalActualHours = records.reduce((sum, r) => sum + (r.workingHours?.actual || 0), 0);
    const avgWorkingHours = records.length > 0 ? +(totalActualHours / records.length).toFixed(1) : 0;

    res.status(200).json({
      success: true,
      data: { totalEmployees, totalRecords: records.length, present, late, halfDay, earlyLeave, onLeave, absent, avgWorkingHours }
    });
  } catch (error) {
    console.error('❌ Get Attendance Summary Error:', error.message);
    res.status(500).json({ success: false, error: 'Failed to get attendance summary', details: error.message });
  }
};

// Export Attendance CSV
const exportAttendanceCSV = async (req, res) => {
  try {
    const { startDate, endDate, status, department } = req.query;
    const where = {};
    const tenantOrg = getTenantOrg(req);
    if (tenantOrg) where.organizationId = tenantOrg;
    if (department) where.departmentId = department;
    if (status && status !== 'all') where.status = status;

    if (startDate && endDate) {
      const start = new Date(startDate);
      start.setHours(0, 0, 0, 0);
      const end = new Date(endDate);
      end.setHours(23, 59, 59, 999);
      where.date = { gte: start, lte: end };
    }

    const records = await prisma.attendance.findMany({
      where,
      include: ATTENDANCE_INCLUDE,
      orderBy: { date: 'desc' }
    });

    const csvHeader = 'Employee ID,Full Name,Department,Date,Shift,Check In,Check Out,Working Hours,Method,Status\n';
    const csvRows = records.map(r => {
      const empId = r.employee?.employeeId || 'N/A';
      const name = `"${(r.employee?.firstName || '')} ${(r.employee?.lastName || '')}"`.trim();
      const dept = `"${r.department?.name || 'General'}"`;
      const dateStr = r.date ? new Date(r.date).toISOString().split('T')[0] : '';
      const shiftName = `"${r.shift?.name || 'Standard'}"`;
      const inTime = r.checkIn?.time ? new Date(r.checkIn.time).toLocaleTimeString() : '-';
      const outTime = r.checkOut?.time ? new Date(r.checkOut.time).toLocaleTimeString() : '-';
      const hours = r.workingHours?.actual || 0;
      const method = r.checkIn?.method || 'manual';
      const stat = r.status || 'present';
      return `${empId},${name},${dept},${dateStr},${shiftName},${inTime},${outTime},${hours},${method},${stat}`;
    }).join('\n');

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename=attendance_report.csv');
    return res.status(200).send(csvHeader + csvRows);
  } catch (error) {
    console.error('❌ Export Attendance CSV Error:', error.message);
    res.status(500).json({ success: false, error: 'Failed to export attendance CSV', details: error.message });
  }
};

// Delete Attendance Record
const deleteAttendanceRecord = async (req, res) => {
  try {
    const where = { id: req.params.id };
    const tenantOrg = getTenantOrg(req);
    if (tenantOrg) where.organizationId = tenantOrg;

    const existing = await prisma.attendance.findFirst({ where });
    if (!existing) {
      return res.status(404).json({ success: false, error: 'Attendance record not found' });
    }

    await prisma.attendance.delete({ where: { id: existing.id } });
    res.status(200).json({ success: true, message: 'Attendance record deleted successfully' });
  } catch (error) {
    console.error('❌ Delete Attendance Record Error:', error.message);
    res.status(500).json({ success: false, error: 'Failed to delete attendance record', details: error.message });
  }
};

// Get Attendance by ID
const getAttendanceById = async (req, res) => {
  try {
    const where = { id: req.params.id };
    const tenantOrg = getTenantOrg(req);
    if (tenantOrg) where.organizationId = tenantOrg;

    const attendance = await prisma.attendance.findFirst({
      where,
      include: ATTENDANCE_INCLUDE
    });

    if (!attendance) {
      return res.status(404).json({ success: false, error: 'Attendance record not found' });
    }

    res.status(200).json({ success: true, data: { attendance: enrichAttendance(attendance) } });
  } catch (error) {
    console.error('❌ Get Attendance Error:', error.message);
    res.status(500).json({ success: false, error: 'Failed to get attendance', details: error.message });
  }
};

// Request Attendance Correction
const requestCorrection = async (req, res) => {
  try {
    const { type, originalValue, newValue, reason } = req.body;
    const attendance = await prisma.attendance.findUnique({ where: { id: req.params.id } });
    if (!attendance) {
      return res.status(404).json({ success: false, error: 'Attendance record not found' });
    }

    const corrections = Array.isArray(attendance.corrections) ? [...attendance.corrections] : [];
    const corrId = Date.now().toString(36);
    corrections.push({
      id: corrId,
      _id: corrId,
      requestedBy: req.user.userId,
      requestedAt: new Date(),
      type,
      originalValue,
      newValue,
      reason,
      status: 'pending'
    });

    const updated = await prisma.attendance.update({
      where: { id: attendance.id },
      data: { corrections }
    });

    const employee = await prisma.employee.findUnique({ where: { id: attendance.employeeId } });
    if (employee && employee.reportingManagerId) {
      await NotificationService.notifyAttendanceCorrection(updated.id, [employee.reportingManagerId]);
    }

    res.status(200).json({
      success: true,
      message: 'Correction request submitted successfully',
      data: { attendance: enrichAttendance(updated) }
    });
  } catch (error) {
    console.error('❌ Request Correction Error:', error.message);
    res.status(500).json({ success: false, error: 'Failed to request correction', details: error.message });
  }
};

// Approve/Reject Correction
const handleCorrection = async (req, res) => {
  try {
    const { correctionId, status, rejectionReason } = req.body;
    const attendance = await prisma.attendance.findUnique({ where: { id: req.params.id } });
    if (!attendance) {
      return res.status(404).json({ success: false, error: 'Attendance record not found' });
    }

    const corrections = Array.isArray(attendance.corrections) ? [...attendance.corrections] : [];
    const idx = corrections.findIndex(c => (c.id === correctionId || c._id === correctionId));
    if (idx === -1) {
      return res.status(404).json({ success: false, error: 'Correction request not found' });
    }

    const correction = { ...corrections[idx] };
    correction.status = status;
    correction.approvedBy = req.user.userId;
    correction.approvedAt = new Date();
    if (status === 'rejected') correction.rejectionReason = rejectionReason;
    corrections[idx] = correction;

    const updateData = { corrections };

    if (status !== 'rejected') {
      if (correction.type === 'check_in') {
        const currentCheckIn = attendance.checkIn ? { ...attendance.checkIn } : {};
        if (typeof correction.newValue === 'string') {
          const [th, tm] = correction.newValue.split(':');
          if (th !== undefined && tm !== undefined) {
            const newDate = new Date(attendance.date);
            newDate.setHours(parseInt(th), parseInt(tm), 0, 0);
            currentCheckIn.time = newDate;
          } else {
            const parsed = new Date(correction.newValue);
            if (!isNaN(parsed.getTime())) currentCheckIn.time = parsed;
          }
        } else if (typeof correction.newValue === 'object' && correction.newValue !== null) {
          Object.assign(currentCheckIn, correction.newValue);
        }
        updateData.checkIn = currentCheckIn;
      } else if (correction.type === 'check_out') {
        const currentCheckOut = attendance.checkOut ? { ...attendance.checkOut } : {};
        if (typeof correction.newValue === 'string') {
          const [th, tm] = correction.newValue.split(':');
          if (th !== undefined && tm !== undefined) {
            const newDate = new Date(attendance.date);
            newDate.setHours(parseInt(th), parseInt(tm), 0, 0);
            currentCheckOut.time = newDate;
          } else {
            const parsed = new Date(correction.newValue);
            if (!isNaN(parsed.getTime())) currentCheckOut.time = parsed;
          }
        } else if (typeof correction.newValue === 'object' && correction.newValue !== null) {
          Object.assign(currentCheckOut, correction.newValue);
        }
        updateData.checkOut = currentCheckOut;
      } else if (correction.type === 'status') {
        updateData.status = typeof correction.newValue === 'string' ? correction.newValue : correction.newValue?.status;
      }
    }

    const updated = await prisma.attendance.update({
      where: { id: attendance.id },
      data: updateData
    });

    res.status(200).json({
      success: true,
      message: `Correction ${status} successfully`,
      data: { attendance: enrichAttendance(updated) }
    });
  } catch (error) {
    console.error('❌ Handle Correction Error:', error.message);
    res.status(500).json({ success: false, error: 'Failed to handle correction', details: error.message });
  }
};

// Add Break
const addBreak = async (req, res) => {
  try {
    const { type, notes } = req.body;
    const attendance = await prisma.attendance.findUnique({ where: { id: req.params.id } });
    if (!attendance) return res.status(404).json({ success: false, error: 'Attendance record not found' });

    const breaks = Array.isArray(attendance.breaks) ? [...attendance.breaks] : [];
    const bid = Date.now().toString(36);
    breaks.push({ id: bid, _id: bid, startTime: new Date(), type: type || 'other', notes: notes || null });

    const updated = await prisma.attendance.update({
      where: { id: attendance.id },
      data: { breaks }
    });

    res.status(200).json({
      success: true,
      message: 'Break started successfully',
      data: { attendance: enrichAttendance(updated) }
    });
  } catch (error) {
    console.error('❌ Add Break Error:', error.message);
    res.status(500).json({ success: false, error: 'Failed to add break', details: error.message });
  }
};

// End Break
const endBreak = async (req, res) => {
  try {
    const { breakId } = req.body;
    const attendance = await prisma.attendance.findUnique({ where: { id: req.params.id } });
    if (!attendance) return res.status(404).json({ success: false, error: 'Attendance record not found' });

    const breaks = Array.isArray(attendance.breaks) ? [...attendance.breaks] : [];
    const idx = breaks.findIndex(b => (b.id === breakId || b._id === breakId));
    if (idx === -1) return res.status(404).json({ success: false, error: 'Break not found' });
    if (breaks[idx].endTime) return res.status(400).json({ success: false, error: 'Break already ended' });

    const endTime = new Date();
    const duration = Math.floor((endTime - new Date(breaks[idx].startTime)) / 60000);
    breaks[idx] = { ...breaks[idx], endTime, duration };

    const updated = await prisma.attendance.update({
      where: { id: attendance.id },
      data: { breaks }
    });

    res.status(200).json({
      success: true,
      message: 'Break ended successfully',
      data: { attendance: enrichAttendance(updated) }
    });
  } catch (error) {
    console.error('❌ End Break Error:', error.message);
    res.status(500).json({ success: false, error: 'Failed to end break', details: error.message });
  }
};

// Get Daily Report
const getDailyReport = async (req, res) => {
  try {
    const { date, organization, department, team } = req.query;
    const queryDate = date ? new Date(date) : new Date();
    queryDate.setHours(0, 0, 0, 0);
    const nextDay = new Date(queryDate);
    nextDay.setDate(nextDay.getDate() + 1);

    const where = { date: { gte: queryDate, lt: nextDay } };

    if (!organization && !department && !team) {
      const employee = await prisma.employee.findFirst({ where: { userId: req.user.userId } });
      if (employee) where.employeeId = employee.id;
    } else {
      if (organization) where.organizationId = organization;
      if (department) where.departmentId = department;
      if (team) where.teamId = team;
    }

    const attendanceRecords = await prisma.attendance.findMany({
      where,
      include: ATTENDANCE_INCLUDE,
      orderBy: { createdAt: 'asc' }
    });

    if (attendanceRecords.length === 1) {
      return res.status(200).json({ success: true, data: enrichAttendance(attendanceRecords[0]) });
    }

    const summary = {
      total: attendanceRecords.length,
      present: attendanceRecords.filter(a => a.status === 'present').length,
      absent: attendanceRecords.filter(a => a.status === 'absent').length,
      late: attendanceRecords.filter(a => a.status === 'late').length,
      halfDay: attendanceRecords.filter(a => a.status === 'half_day').length,
      onLeave: attendanceRecords.filter(a => a.status === 'on_leave').length,
      totalWorkingHours: attendanceRecords.reduce((sum, a) => sum + (a.workingHours?.net || 0), 0),
      totalOvertime: attendanceRecords.reduce((sum, a) => sum + (a.overtime?.totalMinutes || 0), 0) / 60
    };

    res.status(200).json({
      success: true,
      data: {
        date: queryDate,
        summary,
        attendanceRecords: attendanceRecords.map(enrichAttendance)
      }
    });
  } catch (error) {
    console.error('❌ Get Daily Report Error:', error.message);
    res.status(500).json({ success: false, error: 'Failed to get daily report', details: error.message });
  }
};

// Get Monthly Report
const getMonthlyReport = async (req, res) => {
  try {
    const { month, year, organization, department, team, employee } = req.query;
    const targetMonth = month ? parseInt(month) : new Date().getMonth() + 1;
    const targetYear = year ? parseInt(year) : new Date().getFullYear();

    const startDate = new Date(targetYear, targetMonth - 1, 1);
    const endDate = new Date(targetYear, targetMonth, 0, 23, 59, 59, 999);

    const where = { date: { gte: startDate, lte: endDate } };
    if (organization) where.organizationId = organization;
    if (department) where.departmentId = department;
    if (team) where.teamId = team;
    if (employee) where.employeeId = employee;

    const attendanceRecords = await prisma.attendance.findMany({
      where,
      include: ATTENDANCE_INCLUDE,
      orderBy: [{ date: 'asc' }, { employeeId: 'asc' }]
    });

    const employeeStats = {};
    attendanceRecords.forEach(record => {
      const empId = record.employeeId;
      if (!employeeStats[empId]) {
        employeeStats[empId] = {
          employee: withCompat(record.employee),
          department: withCompat(record.department),
          totalDays: 0,
          present: 0,
          absent: 0,
          late: 0,
          halfDay: 0,
          onLeave: 0,
          totalWorkingHours: 0,
          totalOvertime: 0
        };
      }
      employeeStats[empId].totalDays++;
      employeeStats[empId].present += record.status === 'present' ? 1 : 0;
      employeeStats[empId].absent += record.status === 'absent' ? 1 : 0;
      employeeStats[empId].late += record.status === 'late' ? 1 : 0;
      employeeStats[empId].halfDay += record.status === 'half_day' ? 1 : 0;
      employeeStats[empId].onLeave += record.status === 'on_leave' ? 1 : 0;
      employeeStats[empId].totalWorkingHours += record.workingHours?.net || 0;
      employeeStats[empId].totalOvertime += (record.overtime?.totalMinutes || 0) / 60;
    });

    const summary = {
      totalDays: attendanceRecords.length,
      totalPresent: attendanceRecords.filter(a => a.status === 'present').length,
      totalAbsent: attendanceRecords.filter(a => a.status === 'absent').length,
      totalLate: attendanceRecords.filter(a => a.status === 'late').length,
      totalHalfDay: attendanceRecords.filter(a => a.status === 'half_day').length,
      totalOnLeave: attendanceRecords.filter(a => a.status === 'on_leave').length,
      totalWorkingHours: attendanceRecords.reduce((sum, a) => sum + (a.workingHours?.net || 0), 0),
      totalOvertime: attendanceRecords.reduce((sum, a) => sum + (a.overtime?.totalMinutes || 0), 0) / 60
    };

    res.status(200).json({
      success: true,
      data: {
        month: targetMonth,
        year: targetYear,
        startDate,
        endDate,
        summary,
        employeeStats: Object.values(employeeStats)
      }
    });
  } catch (error) {
    console.error('❌ Get Monthly Report Error:', error.message);
    res.status(500).json({ success: false, error: 'Failed to get monthly report', details: error.message });
  }
};

module.exports = {
  checkIn,
  checkOut,
  getAttendanceRecords,
  getTodayStatus,
  getAttendanceSummary,
  exportAttendanceCSV,
  deleteAttendanceRecord,
  getAttendanceById,
  requestCorrection,
  handleCorrection,
  addBreak,
  endBreak,
  getDailyReport,
  getMonthlyReport
};
