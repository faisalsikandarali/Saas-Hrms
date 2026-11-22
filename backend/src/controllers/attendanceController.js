const Attendance = require('../models/Attendance');
const Shift = require('../models/Shift');
const Employee = require('../models/Employee');
const NotificationService = require('../services/notificationService');

// Helper to enforce multi-tenant isolation
const getTenantOrg = (req) => {
  if (req.user && req.user.role !== 'super_admin' && req.user.organization) {
    return req.user.organization;
  }
  return null;
};

// Check-in
const checkIn = async (req, res) => {
  try {
    const { employee: targetEmpId, shift: requestedShiftId, time, location, device, ip, method, notes, faceImage } = req.body;
    
    // Determine target employee:
    // If admin or manager provides employee id, use that employee. Otherwise look up current user's employee record.
    let employee;
    const isManagerOrAdmin = req.user && ['super_admin', 'company_admin', 'hr_manager', 'dept_manager'].includes(req.user.role);
    if (targetEmpId && isManagerOrAdmin) {
      employee = await Employee.findById(targetEmpId);
    } else {
      employee = await Employee.findOne({ user: req.user.userId });
    }
    
    if (!employee) {
      return res.status(404).json({
        success: false,
        error: 'Employee profile not found'
      });
    }

    const employeeId = employee._id;

    // Check if attendance already exists for today
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const existingAttendance = await Attendance.findOne({
      employee: employeeId,
      date: { $gte: today, $lt: tomorrow }
    });

    if (existingAttendance) {
      return res.status(400).json({
        success: false,
        error: 'Attendance record already exists for today'
      });
    }

    // Get shift details
    let shift = null;
    if (requestedShiftId) {
      shift = await Shift.findById(requestedShiftId);
    }
    if (!shift && employee.workSchedule?.shift) {
      shift = await Shift.findOne({
        organization: employee.organization,
        $or: [
          { name: employee.workSchedule.shift },
          { name: new RegExp(employee.workSchedule.shift, 'i') },
          { code: new RegExp(employee.workSchedule.shift, 'i') }
        ]
      }) || await Shift.findOne({
        $or: [
          { name: employee.workSchedule.shift },
          { name: new RegExp(employee.workSchedule.shift, 'i') },
          { code: new RegExp(employee.workSchedule.shift, 'i') }
        ]
      });
    }
    if (!shift && employee.organization) {
      shift = await Shift.findOne({ organization: employee.organization, isDefault: true })
           || await Shift.findOne({ organization: employee.organization });
    }
    if (!shift) {
      shift = await Shift.findOne({ isDefault: true }) || await Shift.findOne({});
    }
    if (!shift) {
      shift = {
        _id: null,
        name: 'Default Shift',
        code: 'DEFAULT',
        startTime: '09:00',
        endTime: '18:00',
        workingHours: 9,
        gracePeriod: 15,
        attendanceRules: {
          lateArrivalThreshold: 15,
          earlyDepartureThreshold: 15
        },
        overtimeRules: {
          rate: 1.5,
          doubleOvertimeRate: 2.0,
          doubleOvertimeAfter: 2
        }
      };
    }

    // Parse checkInTime
    let checkInTime = new Date();
    if (time) {
      const [th, tm] = time.split(':');
      if (th !== undefined && tm !== undefined) {
        checkInTime = new Date(today);
        checkInTime.setHours(parseInt(th), parseInt(tm), 0, 0);
      }
    }

    // Calculate late arrival
    const shiftStartTime = new Date(today);
    const [hours, minutes] = (shift.startTime || '09:00').split(':');
    shiftStartTime.setHours(parseInt(hours), parseInt(minutes), 0, 0);

    const gracePeriod = shift.gracePeriod !== undefined ? shift.gracePeriod : 15;
    const lateMinutes = Math.max(0, Math.floor((checkInTime - shiftStartTime) / 60000) - gracePeriod);
    const isLate = lateMinutes > 0;

    // Create attendance record
    const attendance = new Attendance({
      employee: employeeId,
      organization: employee.organization,
      date: today,
      shift: shift._id,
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
      workingHours: {
        scheduled: shift.workingHours || 9
      },
      lateArrival: {
        isLate,
        minutes: lateMinutes,
        threshold: shift.attendanceRules?.lateArrivalThreshold || 15
      },
      branch: employee.branch || null,
      department: employee.department || null,
      team: employee.team || null,
      createdBy: req.user.userId
    });

    await attendance.save();

    // Send notification to HR managers about check-in
    try {
      const User = require('../models/User');
      const hrManagers = await User.find({ 
        role: { $in: ['hr_manager', 'company_admin', 'super_admin'] }
      }).select('_id');
      
      const managerIds = hrManagers.map(u => u._id);
      
      if (managerIds.length > 0) {
        await NotificationService.notifyCheckIn(attendance._id, employeeId, managerIds);
      }
    } catch (notifError) {
      console.error('Notification error (non-critical):', notifError.message);
    }

    // Send notification if late
    if (isLate && employee.reportingManager) {
      await NotificationService.notifyLateAttendance(attendance._id, employeeId, [employee.reportingManager]);
    }

    // Populate for response
    await attendance.populate('employee', 'firstName lastName fullName email employeeId profilePhoto');
    if (shift._id) {
      await attendance.populate('shift', 'name code startTime endTime');
    }
    await attendance.populate('organization', 'name');

    res.status(201).json({
      success: true,
      message: 'Check-in successful',
      data: { 
        attendance,
        checkIn: attendance.checkIn.time
      }
    });
  } catch (error) {
    console.error('❌ Check-in Error:', error.message);
    res.status(500).json({
      success: false,
      error: 'Failed to check in',
      details: error.message
    });
  }
};

// Check-out
const checkOut = async (req, res) => {
  try {
    const { employee: targetEmpId, time, location, device, ip, method, notes } = req.body;
    
    let employee;
    const isManagerOrAdmin = req.user && ['super_admin', 'company_admin', 'hr_manager', 'dept_manager'].includes(req.user.role);
    if (targetEmpId && isManagerOrAdmin) {
      employee = await Employee.findById(targetEmpId);
    } else {
      employee = await Employee.findOne({ user: req.user.userId });
    }
    
    if (!employee) {
      return res.status(404).json({
        success: false,
        error: 'Employee profile not found'
      });
    }

    const employeeId = employee._id;

    // Find today's attendance
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const attendance = await Attendance.findOne({
      employee: employeeId,
      date: { $gte: today, $lt: tomorrow }
    });

    if (!attendance) {
      return res.status(404).json({
        success: false,
        error: 'No check-in record found for today'
      });
    }

    if (attendance.checkOut?.time) {
      return res.status(400).json({
        success: false,
        error: 'Already checked out for today'
      });
    }

    // Get shift details
    let shift = attendance.shift ? await Shift.findById(attendance.shift) : null;
    if (!shift) {
      shift = {
        endTime: '18:00',
        workingHours: 9,
        gracePeriod: 15,
        attendanceRules: {
          earlyDepartureThreshold: 15
        },
        overtimeRules: {
          rate: 1.5,
          doubleOvertimeRate: 2.0,
          doubleOvertimeAfter: 2
        }
      };
    }

    // Parse checkOutTime
    let checkOutTime = new Date();
    if (time) {
      const [th, tm] = time.split(':');
      if (th !== undefined && tm !== undefined) {
        checkOutTime = new Date(today);
        checkOutTime.setHours(parseInt(th), parseInt(tm), 0, 0);
      }
    }

    const checkInTime = attendance.checkIn.time;
    const totalMinutes = Math.max(0, Math.floor((checkOutTime - checkInTime) / 60000));
    const breakMinutes = attendance.totalBreakDuration || 0;
    const netMinutes = Math.max(0, totalMinutes - breakMinutes);
    const netHours = +(netMinutes / 60).toFixed(2);

    // Calculate early departure
    const shiftEndTime = new Date(today);
    const [hours, minutes] = (shift.endTime || '18:00').split(':');
    shiftEndTime.setHours(parseInt(hours), parseInt(minutes), 0, 0);

    const gracePeriod = shift.gracePeriod !== undefined ? shift.gracePeriod : 15;
    const earlyMinutes = Math.max(0, Math.floor((shiftEndTime - checkOutTime) / 60000) - gracePeriod);
    const isEarly = earlyMinutes > 0;

    // Calculate overtime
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

    // Update attendance
    attendance.checkOut = {
      time: checkOutTime,
      location: location || null,
      device: device || null,
      ip: ip || null,
      method: method || 'manual',
      notes: notes || null
    };

    if (!attendance.workingHours) attendance.workingHours = {};
    attendance.workingHours.actual = +(totalMinutes / 60).toFixed(2);
    attendance.workingHours.net = netHours;

    attendance.earlyDeparture = {
      isEarly,
      minutes: earlyMinutes,
      threshold: shift.attendanceRules?.earlyDepartureThreshold || 15
    };

    attendance.overtime = {
      totalMinutes: overtimeMinutes,
      regular: {
        minutes: regularOvertime,
        rate: shift.overtimeRules?.rate || 1.5
      },
      double: {
        minutes: doubleOvertime,
        rate: shift.overtimeRules?.doubleOvertimeRate || 2.0
      }
    };

    // Determine status
    if (attendance.lateArrival?.isLate && isEarly) {
      attendance.status = 'half_day';
    } else if (attendance.lateArrival?.isLate) {
      attendance.status = 'late';
    } else if (isEarly) {
      attendance.status = 'early_leave';
    } else {
      attendance.status = 'present';
    }

    await attendance.save();

    // Send notification to HR managers about check-out
    try {
      const User = require('../models/User');
      const hrManagers = await User.find({ 
        role: { $in: ['hr_manager', 'company_admin', 'super_admin'] }
      }).select('_id');
      
      const managerIds = hrManagers.map(u => u._id);
      
      if (managerIds.length > 0) {
        await NotificationService.notifyCheckOut(attendance._id, employeeId, managerIds);
      }
    } catch (notifError) {
      console.error('Notification error (non-critical):', notifError.message);
    }

    // Populate for response
    await attendance.populate('employee', 'firstName lastName fullName email employeeId profilePhoto');
    if (shift._id) {
      await attendance.populate('shift', 'name code startTime endTime');
    }

    res.status(200).json({
      success: true,
      message: 'Check-out successful',
      data: { 
        attendance,
        checkOut: attendance.checkOut.time
      }
    });
  } catch (error) {
    console.error('❌ Check-out Error:', error.message);
    res.status(500).json({
      success: false,
      error: 'Failed to check out',
      details: error.message
    });
  }
};

// Get Attendance Records
const getAttendanceRecords = async (req, res) => {
  try {
    const { 
      employee, 
      organization, 
      department, 
      team, 
      status, 
      startDate, 
      endDate, 
      page = 1, 
      limit = 50 
    } = req.query;
    
    const query = {};
    const tenantOrg = getTenantOrg(req);
    if (tenantOrg) {
      query.organization = tenantOrg;
    } else if (organization) {
      query.organization = organization;
    }

    // Employee role isolation: employees only see their own attendance records
    if (req.user && req.user.role === 'employee') {
      const myEmp = await Employee.findOne({ user: req.user.userId });
      if (myEmp) {
        query.employee = myEmp._id;
      }
    } else if (employee) {
      query.employee = employee;
    }

    if (department) query.department = department;
    if (team) query.team = team;
    if (status && status !== 'all') query.status = status;
    
    if (startDate && endDate) {
      const start = new Date(startDate);
      start.setHours(0, 0, 0, 0);
      const end = new Date(endDate);
      end.setHours(23, 59, 59, 999);
      query.date = { $gte: start, $lte: end };
    } else if (startDate) {
      const start = new Date(startDate);
      start.setHours(0, 0, 0, 0);
      const end = new Date(startDate);
      end.setHours(23, 59, 59, 999);
      query.date = { $gte: start, $lte: end };
    }

    const attendanceRecords = await Attendance.find(query)
      .populate('employee', 'firstName lastName fullName email employeeId profilePhoto')
      .populate('shift', 'name code startTime endTime')
      .populate('organization', 'name')
      .populate('branch', 'name')
      .populate('department', 'name')
      .populate('team', 'name')
      .sort({ date: -1, 'checkIn.time': -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Attendance.countDocuments(query);

    res.status(200).json({
      success: true,
      data: {
        attendanceRecords,
        attendance: attendanceRecords, // Dual key for backwards & frontend compatibility
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / limit)
        }
      }
    });
  } catch (error) {
    console.error('❌ Get Attendance Records Error:', error.message);
    res.status(500).json({
      success: false,
      error: 'Failed to get attendance records',
      details: error.message
    });
  }
};

// Get Today's Live Attendance Status for current user
const getTodayStatus = async (req, res) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const employee = await Employee.findOne({ user: req.user.userId });
    if (!employee) {
      return res.status(200).json({
        success: true,
        data: {
          isCheckedIn: false,
          checkIn: null,
          checkOut: null,
          attendance: null
        }
      });
    }

    const attendance = await Attendance.findOne({
      employee: employee._id,
      date: { $gte: today, $lt: tomorrow }
    })
      .populate('employee', 'firstName lastName fullName email employeeId profilePhoto')
      .populate('shift', 'name code startTime endTime');

    const isCheckedIn = !!(attendance && attendance.checkIn?.time && !attendance.checkOut?.time);

    res.status(200).json({
      success: true,
      data: {
        isCheckedIn,
        checkIn: attendance?.checkIn?.time || null,
        checkOut: attendance?.checkOut?.time || null,
        attendance: attendance || null,
        employee: {
          employeeId: employee.employeeId,
          fullName: `${employee.firstName} ${employee.lastName}`,
          id: employee._id
        }
      }
    });
  } catch (error) {
    console.error('❌ Get Today Status Error:', error.message);
    res.status(500).json({
      success: false,
      error: 'Failed to get today status',
      details: error.message
    });
  }
};

// Get Today's Attendance Summary Metrics
const getAttendanceSummary = async (req, res) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const query = { date: { $gte: today, $lt: tomorrow } };
    const tenantOrg = getTenantOrg(req);
    if (tenantOrg) query.organization = tenantOrg;

    const records = await Attendance.find(query);
    
    // Total employees count in this tenant/company
    const empQuery = { status: 'active' };
    if (tenantOrg) empQuery.organization = tenantOrg;
    const totalEmployees = await Employee.countDocuments(empQuery);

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
      data: {
        totalEmployees,
        totalRecords: records.length,
        present,
        late,
        halfDay,
        earlyLeave,
        onLeave,
        absent,
        avgWorkingHours
      }
    });
  } catch (error) {
    console.error('❌ Get Attendance Summary Error:', error.message);
    res.status(500).json({
      success: false,
      error: 'Failed to get attendance summary',
      details: error.message
    });
  }
};

// Export Attendance to CSV
const exportAttendanceCSV = async (req, res) => {
  try {
    const { startDate, endDate, status, department } = req.query;
    const query = {};
    const tenantOrg = getTenantOrg(req);
    if (tenantOrg) query.organization = tenantOrg;
    if (department) query.department = department;
    if (status && status !== 'all') query.status = status;

    if (startDate && endDate) {
      const start = new Date(startDate);
      start.setHours(0, 0, 0, 0);
      const end = new Date(endDate);
      end.setHours(23, 59, 59, 999);
      query.date = { $gte: start, $lte: end };
    }

    const records = await Attendance.find(query)
      .populate('employee', 'firstName lastName employeeId')
      .populate('department', 'name')
      .populate('shift', 'name')
      .sort({ date: -1 });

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
    res.status(500).json({
      success: false,
      error: 'Failed to export attendance CSV',
      details: error.message
    });
  }
};

// Delete Attendance Record
const deleteAttendanceRecord = async (req, res) => {
  try {
    const query = { _id: req.params.id };
    const tenantOrg = getTenantOrg(req);
    if (tenantOrg) query.organization = tenantOrg;

    const record = await Attendance.findOneAndDelete(query);
    if (!record) {
      return res.status(404).json({
        success: false,
        error: 'Attendance record not found'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Attendance record deleted successfully'
    });
  } catch (error) {
    console.error('❌ Delete Attendance Record Error:', error.message);
    res.status(500).json({
      success: false,
      error: 'Failed to delete attendance record',
      details: error.message
    });
  }
};

// Get Attendance by ID
const getAttendanceById = async (req, res) => {
  try {
    const query = { _id: req.params.id };
    const tenantOrg = getTenantOrg(req);
    if (tenantOrg) query.organization = tenantOrg;

    const attendance = await Attendance.findOne(query)
      .populate('employee', 'firstName lastName fullName email employeeId profilePhoto')
      .populate('shift', 'name code startTime endTime')
      .populate('organization', 'name')
      .populate('branch', 'name')
      .populate('department', 'name')
      .populate('team', 'name')
      .populate('corrections.requestedBy', 'fullName email')
      .populate('corrections.approvedBy', 'fullName email');

    if (!attendance) {
      return res.status(404).json({
        success: false,
        error: 'Attendance record not found'
      });
    }

    res.status(200).json({
      success: true,
      data: { attendance }
    });
  } catch (error) {
    console.error('❌ Get Attendance Error:', error.message);
    res.status(500).json({
      success: false,
      error: 'Failed to get attendance',
      details: error.message
    });
  }
};

// Request Attendance Correction
const requestCorrection = async (req, res) => {
  try {
    const { type, originalValue, newValue, reason } = req.body;
    
    const attendance = await Attendance.findById(req.params.id);
    if (!attendance) {
      return res.status(404).json({
        success: false,
        error: 'Attendance record not found'
      });
    }

    attendance.corrections.push({
      requestedBy: req.user.userId,
      type,
      originalValue,
      newValue,
      reason,
      status: 'pending'
    });

    await attendance.save();

    // Send notification to managers
    const employee = await Employee.findById(attendance.employee);
    if (employee && employee.reportingManager) {
      await NotificationService.notifyAttendanceCorrection(attendance._id, [employee.reportingManager]);
    }

    res.status(200).json({
      success: true,
      message: 'Correction request submitted successfully',
      data: { attendance }
    });
  } catch (error) {
    console.error('❌ Request Correction Error:', error.message);
    res.status(500).json({
      success: false,
      error: 'Failed to request correction',
      details: error.message
    });
  }
};

// Approve/Reject Correction
const handleCorrection = async (req, res) => {
  try {
    const { correctionId, status, rejectionReason } = req.body;
    
    const attendance = await Attendance.findById(req.params.id);
    if (!attendance) {
      return res.status(404).json({
        success: false,
        error: 'Attendance record not found'
      });
    }

    const correction = attendance.corrections.id(correctionId);
    if (!correction) {
      return res.status(404).json({
        success: false,
        error: 'Correction request not found'
      });
    }

    correction.status = status;
    correction.approvedBy = req.user.userId;
    correction.approvedAt = new Date();
    
    if (status === 'rejected') {
      correction.rejectionReason = rejectionReason;
    } else {
      // Apply the correction safely
      if (correction.type === 'check_in') {
        if (typeof correction.newValue === 'string') {
          const [th, tm] = correction.newValue.split(':');
          if (th !== undefined && tm !== undefined) {
            const newDate = new Date(attendance.date);
            newDate.setHours(parseInt(th), parseInt(tm), 0, 0);
            if (!attendance.checkIn) attendance.checkIn = {};
            attendance.checkIn.time = newDate;
          } else {
            const parsed = new Date(correction.newValue);
            if (!isNaN(parsed.getTime())) {
              if (!attendance.checkIn) attendance.checkIn = {};
              attendance.checkIn.time = parsed;
            }
          }
        } else if (typeof correction.newValue === 'object' && correction.newValue !== null) {
          attendance.checkIn = { ...attendance.checkIn?.toObject(), ...correction.newValue };
        }
      } else if (correction.type === 'check_out') {
        if (typeof correction.newValue === 'string') {
          const [th, tm] = correction.newValue.split(':');
          if (th !== undefined && tm !== undefined) {
            const newDate = new Date(attendance.date);
            newDate.setHours(parseInt(th), parseInt(tm), 0, 0);
            if (!attendance.checkOut) attendance.checkOut = {};
            attendance.checkOut.time = newDate;
          } else {
            const parsed = new Date(correction.newValue);
            if (!isNaN(parsed.getTime())) {
              if (!attendance.checkOut) attendance.checkOut = {};
              attendance.checkOut.time = parsed;
            }
          }
        } else if (typeof correction.newValue === 'object' && correction.newValue !== null) {
          attendance.checkOut = { ...attendance.checkOut?.toObject(), ...correction.newValue };
        }
      } else if (correction.type === 'status') {
        attendance.status = typeof correction.newValue === 'string' ? correction.newValue : correction.newValue?.status;
      }
    }

    await attendance.save();

    res.status(200).json({
      success: true,
      message: `Correction ${status} successfully`,
      data: { attendance }
    });
  } catch (error) {
    console.error('❌ Handle Correction Error:', error.message);
    res.status(500).json({
      success: false,
      error: 'Failed to handle correction',
      details: error.message
    });
  }
};

// Add Break
const addBreak = async (req, res) => {
  try {
    const { type, notes } = req.body;
    
    const attendance = await Attendance.findById(req.params.id);
    if (!attendance) {
      return res.status(404).json({
        success: false,
        error: 'Attendance record not found'
      });
    }

    attendance.breaks.push({
      startTime: new Date(),
      type: type || 'other',
      notes: notes || null
    });

    await attendance.save();

    res.status(200).json({
      success: true,
      message: 'Break started successfully',
      data: { attendance }
    });
  } catch (error) {
    console.error('❌ Add Break Error:', error.message);
    res.status(500).json({
      success: false,
      error: 'Failed to add break',
      details: error.message
    });
  }
};

// End Break
const endBreak = async (req, res) => {
  try {
    const { breakId } = req.body;
    
    const attendance = await Attendance.findById(req.params.id);
    if (!attendance) {
      return res.status(404).json({
        success: false,
        error: 'Attendance record not found'
      });
    }

    const break_ = attendance.breaks.id(breakId);
    if (!break_) {
      return res.status(404).json({
        success: false,
        error: 'Break not found'
      });
    }

    if (break_.endTime) {
      return res.status(400).json({
        success: false,
        error: 'Break already ended'
      });
    }

    break_.endTime = new Date();
    break_.duration = Math.floor((break_.endTime - break_.startTime) / 60000);

    await attendance.save();

    res.status(200).json({
      success: true,
      message: 'Break ended successfully',
      data: { attendance }
    });
  } catch (error) {
    console.error('❌ End Break Error:', error.message);
    res.status(500).json({
      success: false,
      error: 'Failed to end break',
      details: error.message
    });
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

    const query = { date: { $gte: queryDate, $lt: nextDay } };
    
    // If no filters provided, get only current user's attendance
    if (!organization && !department && !team) {
      // Find employee by user reference
      const employee = await Employee.findOne({ user: req.user.userId });
      if (employee) {
        query.employee = employee._id;
      }
    } else {
      if (organization) query.organization = organization;
      if (department) query.department = department;
      if (team) query.team = team;
    }

    const attendanceRecords = await Attendance.find(query)
      .populate('employee', 'firstName lastName fullName email employeeId profilePhoto')
      .populate('shift', 'name code')
      .populate('department', 'name')
      .populate('team', 'name')
      .sort({ checkIn: 1 });

    // If single employee, return that record directly
    if (attendanceRecords.length === 1) {
      return res.status(200).json({
        success: true,
        data: attendanceRecords[0]
      });
    }

    // Calculate summary
    const summary = {
      total: attendanceRecords.length,
      present: attendanceRecords.filter(a => a.status === 'present').length,
      absent: attendanceRecords.filter(a => a.status === 'absent').length,
      late: attendanceRecords.filter(a => a.status === 'late').length,
      halfDay: attendanceRecords.filter(a => a.status === 'half_day').length,
      onLeave: attendanceRecords.filter(a => a.status === 'on_leave').length,
      totalWorkingHours: attendanceRecords.reduce((sum, a) => sum + (a.workingHours.net || 0), 0),
      totalOvertime: attendanceRecords.reduce((sum, a) => sum + (a.overtime.totalMinutes || 0), 0) / 60
    };

    res.status(200).json({
      success: true,
      data: {
        date: queryDate,
        summary,
        attendanceRecords
      }
    });
  } catch (error) {
    console.error('❌ Get Daily Report Error:', error.message);
    res.status(500).json({
      success: false,
      error: 'Failed to get daily report',
      details: error.message
    });
  }
};

// Get Monthly Report
const getMonthlyReport = async (req, res) => {
  try {
    const { month, year, organization, department, team, employee } = req.query;
    
    const targetMonth = month ? parseInt(month) : new Date().getMonth() + 1;
    const targetYear = year ? parseInt(year) : new Date().getFullYear();

    const startDate = new Date(targetYear, targetMonth - 1, 1);
    const endDate = new Date(targetYear, targetMonth, 0);

    const query = {
      date: { $gte: startDate, $lte: endDate }
    };
    if (organization) query.organization = organization;
    if (department) query.department = department;
    if (team) query.team = team;
    if (employee) query.employee = employee;

    const attendanceRecords = await Attendance.find(query)
      .populate('employee', 'firstName lastName fullName email employeeId profilePhoto')
      .populate('shift', 'name code')
      .populate('department', 'name')
      .sort({ date: 1, employee: 1 });

    // Group by employee
    const employeeStats = {};
    attendanceRecords.forEach(record => {
      const empId = record.employee._id.toString();
      if (!employeeStats[empId]) {
        employeeStats[empId] = {
          employee: record.employee,
          department: record.department,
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
      employeeStats[empId].totalWorkingHours += record.workingHours.net || 0;
      employeeStats[empId].totalOvertime += (record.overtime.totalMinutes || 0) / 60;
    });

    const summary = {
      totalDays: attendanceRecords.length,
      totalPresent: attendanceRecords.filter(a => a.status === 'present').length,
      totalAbsent: attendanceRecords.filter(a => a.status === 'absent').length,
      totalLate: attendanceRecords.filter(a => a.status === 'late').length,
      totalHalfDay: attendanceRecords.filter(a => a.status === 'half_day').length,
      totalOnLeave: attendanceRecords.filter(a => a.status === 'on_leave').length,
      totalWorkingHours: attendanceRecords.reduce((sum, a) => sum + (a.workingHours.net || 0), 0),
      totalOvertime: attendanceRecords.reduce((sum, a) => sum + (a.overtime.totalMinutes || 0), 0) / 60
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
    res.status(500).json({
      success: false,
      error: 'Failed to get monthly report',
      details: error.message
    });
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