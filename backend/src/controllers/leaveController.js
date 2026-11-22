const LeaveType = require('../models/LeaveType');
const LeaveBalance = require('../models/LeaveBalance');
const Leave = require('../models/Leave');
const Attendance = require('../models/Attendance');
const Employee = require('../models/Employee');
const Organization = require('../models/Organization');
const NotificationService = require('../services/notificationService');

// Multi-tenant Helper
const getTenantOrg = (req) => {
  if (req.user?.role === 'super_admin') return null;
  return req.user?.organization || null;
};

// ============ Leave Type Management ============

// Create Leave Type
const createLeaveType = async (req, res) => {
  try {
    const tenantOrg = getTenantOrg(req);
    let organization = tenantOrg || req.body.organization || req.body.organizationId || req.user?.organization;

    if (!organization && req.user?.role === 'super_admin') {
      const firstOrg = await Organization.findOne({ status: 'active' });
      if (firstOrg) organization = firstOrg._id;
    }

    if (!organization) {
      return res.status(400).json({
        success: false,
        error: 'Organization is required for leave type'
      });
    }

    const name = req.body.name?.trim();
    if (!name) {
      return res.status(400).json({
        success: false,
        error: 'Leave type name is required'
      });
    }

    let code = (req.body.code || name.replace(/[^a-zA-Z0-9]/g, '_')).toUpperCase().trim();
    const existing = await LeaveType.findOne({ code, organization });
    if (existing) {
      code = `${code}_${Math.floor(100 + Math.random() * 900)}`;
    }

    const annualLimit = Number(req.body.annualLimit ?? req.body.daysPerYear ?? 14);
    const isPaid = req.body.isPaid !== undefined ? Boolean(req.body.isPaid) : (req.body.paid !== undefined ? Boolean(req.body.paid) : true);
    const requiresApproval = req.body.requiresApproval !== undefined ? Boolean(req.body.requiresApproval) : true;
    const approvalLevels = Number(req.body.approvalLevels || (requiresApproval ? 1 : 0));

    const carryForwardData = {
      enabled: Boolean(req.body.carryForward?.enabled ?? req.body.carryForward ?? false),
      maxDays: Number(req.body.carryForward?.maxDays ?? req.body.maxCarryForwardDays ?? 0),
      expiryMonths: Number(req.body.carryForward?.expiryMonths ?? 12)
    };

    const leaveType = new LeaveType({
      name,
      code,
      description: req.body.description || null,
      organization,
      annualLimit,
      isPaid,
      carryForward: carryForwardData,
      requiresApproval,
      approvalLevels: Math.max(1, approvalLevels),
      status: req.body.status || 'active',
      createdBy: req.user.userId
    });

    await leaveType.save();
    await leaveType.populate('organization', 'name');

    res.status(201).json({
      success: true,
      message: 'Leave type created successfully',
      data: { leaveType }
    });
  } catch (error) {
    console.error('❌ Create Leave Type Error:', error.message);
    res.status(500).json({
      success: false,
      error: 'Failed to create leave type',
      details: error.message
    });
  }
};

// Get All Leave Types
const getAllLeaveTypes = async (req, res) => {
  try {
    const tenantOrg = getTenantOrg(req);
    const { organization, status, page = 1, limit = 50 } = req.query;
    
    const query = {};
    if (tenantOrg) {
      query.organization = tenantOrg;
    } else if (organization) {
      query.organization = organization;
    }

    if (status) query.status = status;

    const leaveTypes = await LeaveType.find(query)
      .populate('organization', 'name')
      .sort({ createdAt: -1 })
      .limit(parseInt(limit))
      .skip((parseInt(page) - 1) * parseInt(limit));

    const total = await LeaveType.countDocuments(query);

    res.status(200).json({
      success: true,
      data: {
        leaveTypes,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / limit)
        }
      }
    });
  } catch (error) {
    console.error('❌ Get Leave Types Error:', error.message);
    res.status(500).json({
      success: false,
      error: 'Failed to get leave types',
      details: error.message
    });
  }
};

// Update Leave Type
const updateLeaveType = async (req, res) => {
  try {
    const tenantOrg = getTenantOrg(req);
    const query = { _id: req.params.id };
    if (tenantOrg) query.organization = tenantOrg;

    const updateData = { ...req.body, updatedAt: Date.now() };
    if (req.body.daysPerYear !== undefined && req.body.annualLimit === undefined) {
      updateData.annualLimit = Number(req.body.daysPerYear);
    }
    if (req.body.paid !== undefined && req.body.isPaid === undefined) {
      updateData.isPaid = Boolean(req.body.paid);
    }

    const leaveType = await LeaveType.findOneAndUpdate(
      query,
      updateData,
      { new: true, runValidators: true }
    );

    if (!leaveType) {
      return res.status(404).json({
        success: false,
        error: 'Leave type not found'
      });
    }

    await leaveType.populate('organization', 'name');

    res.status(200).json({
      success: true,
      message: 'Leave type updated successfully',
      data: { leaveType }
    });
  } catch (error) {
    console.error('❌ Update Leave Type Error:', error.message);
    res.status(500).json({
      success: false,
      error: 'Failed to update leave type',
      details: error.message
    });
  }
};

// Delete Leave Type
const deleteLeaveType = async (req, res) => {
  try {
    const tenantOrg = getTenantOrg(req);
    const query = { _id: req.params.id };
    if (tenantOrg) query.organization = tenantOrg;

    const leaveType = await LeaveType.findOneAndDelete(query);

    if (!leaveType) {
      return res.status(404).json({
        success: false,
        error: 'Leave type not found'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Leave type deleted successfully'
    });
  } catch (error) {
    console.error('❌ Delete Leave Type Error:', error.message);
    res.status(500).json({
      success: false,
      error: 'Failed to delete leave type',
      details: error.message
    });
  }
};

// ============ Leave Balance Management ============

// Initialize Leave Balance for Employee
const initializeLeaveBalance = async (req, res) => {
  try {
    const employeeId = req.body.employeeId || req.body.employee;
    const leaveTypeId = req.body.leaveTypeId || req.body.leaveType;
    const { allocated, year } = req.body;

    const currentYear = year || new Date().getFullYear();

    const existingBalance = await LeaveBalance.findOne({
      employee: employeeId,
      leaveType: leaveTypeId,
      year: currentYear
    });

    if (existingBalance) {
      return res.status(400).json({
        success: false,
        error: 'Leave balance already exists for this employee and leave type'
      });
    }

    const emp = await Employee.findById(employeeId);
    if (!emp) {
      return res.status(404).json({ success: false, error: 'Employee not found' });
    }

    const leaveBalance = new LeaveBalance({
      employee: employeeId,
      organization: emp.organization,
      leaveType: leaveTypeId,
      allocated: allocated || 14,
      year: currentYear,
      createdBy: req.user.userId
    });

    await leaveBalance.save();

    await leaveBalance.populate('employee', 'firstName lastName fullName email employeeId profilePhoto');
    await leaveBalance.populate('leaveType', 'name code');
    await leaveBalance.populate('organization', 'name');

    res.status(201).json({
      success: true,
      message: 'Leave balance initialized successfully',
      data: { leaveBalance }
    });
  } catch (error) {
    console.error('❌ Initialize Leave Balance Error:', error.message);
    res.status(500).json({
      success: false,
      error: 'Failed to initialize leave balance',
      details: error.message
    });
  }
};

// Get Leave Balance
const getLeaveBalance = async (req, res) => {
  try {
    const tenantOrg = getTenantOrg(req);
    const currentYear = parseInt(req.query.year) || new Date().getFullYear();
    const query = { year: currentYear };

    if (tenantOrg) {
      query.organization = tenantOrg;
    }

    if (req.user?.role === 'employee') {
      const myEmp = await Employee.findOne({ user: req.user.userId });
      if (myEmp) {
        query.employee = myEmp._id;
      }
    } else if (req.query.employeeId || req.query.employee) {
      query.employee = req.query.employeeId || req.query.employee;
    }

    const leaveBalances = await LeaveBalance.find(query)
      .populate('employee', 'firstName lastName fullName email employeeId profilePhoto')
      .populate('leaveType', 'name code isPaid annualLimit')
      .populate('organization', 'name')
      .sort({ 'leaveType.name': 1 });

    res.status(200).json({
      success: true,
      data: { leaveBalances, year: currentYear }
    });
  } catch (error) {
    console.error('❌ Get Leave Balance Error:', error.message);
    res.status(500).json({
      success: false,
      error: 'Failed to get leave balance',
      details: error.message
    });
  }
};

// Update Leave Balance
const updateLeaveBalance = async (req, res) => {
  try {
    const { allocated, notes } = req.body;
    
    const leaveBalance = await LeaveBalance.findById(req.params.id);
    if (!leaveBalance) {
      return res.status(404).json({
        success: false,
        error: 'Leave balance not found'
      });
    }

    const previousBalance = leaveBalance.allocated;
    leaveBalance.allocated = allocated;
    leaveBalance.notes = notes;
    leaveBalance.updatedBy = req.user.userId;

    leaveBalance.balanceHistory.push({
      action: 'adjusted',
      days: allocated - previousBalance,
      previousBalance,
      newBalance: allocated,
      notes: notes || 'Balance adjusted',
      updatedBy: req.user.userId
    });

    await leaveBalance.save();

    await leaveBalance.populate('employee', 'firstName lastName fullName email employeeId profilePhoto');
    await leaveBalance.populate('leaveType', 'name code');

    res.status(200).json({
      success: true,
      message: 'Leave balance updated successfully',
      data: { leaveBalance }
    });
  } catch (error) {
    console.error('❌ Update Leave Balance Error:', error.message);
    res.status(500).json({
      success: false,
      error: 'Failed to update leave balance',
      details: error.message
    });
  }
};

// ============ Leave Request Management ============

// Create Leave Request
const createLeaveRequest = async (req, res) => {
  try {
    let employeeId = req.body.employeeId || req.body.employee;
    const leaveTypeId = req.body.leaveTypeId || req.body.leaveType;
    const { startDate, endDate, reason, notes, emergencyContact, handover, documents } = req.body;

    if (!startDate || !endDate) {
      return res.status(400).json({
        success: false,
        error: 'Start date and end date are required'
      });
    }

    // Resolve employee if requested by logged-in employee
    if (!employeeId && req.user?.role === 'employee') {
      const myEmp = await Employee.findOne({ user: req.user.userId });
      if (myEmp) employeeId = myEmp._id;
    }

    if (!employeeId) {
      return res.status(400).json({
        success: false,
        error: 'Employee is required'
      });
    }

    if (!leaveTypeId) {
      return res.status(400).json({
        success: false,
        error: 'Leave type is required'
      });
    }

    // Calculate total days
    const start = new Date(startDate);
    const end = new Date(endDate);
    const calcDays = Math.max(1, Math.ceil((end - start) / (1000 * 60 * 60 * 24)) + 1);
    const totalDays = Number(req.body.totalDays) || calcDays;

    // Get leave type
    const leaveType = await LeaveType.findById(leaveTypeId);
    if (!leaveType) {
      return res.status(404).json({
        success: false,
        error: 'Leave type not found'
      });
    }

    // Get employee details
    const employee = await Employee.findById(employeeId);
    if (!employee) {
      return res.status(404).json({
        success: false,
        error: 'Employee not found'
      });
    }

    // Check / Auto-initialize leave balance
    const currentYear = new Date().getFullYear();
    let leaveBalance = await LeaveBalance.findOne({
      employee: employeeId,
      leaveType: leaveTypeId,
      year: currentYear
    });

    if (!leaveBalance) {
      const allocatedLimit = leaveType.annualLimit || totalDays || 15;
      leaveBalance = new LeaveBalance({
        employee: employeeId,
        organization: employee.organization,
        leaveType: leaveTypeId,
        allocated: allocatedLimit,
        used: 0,
        pending: 0,
        year: currentYear,
        createdBy: req.user.userId
      });
      await leaveBalance.save();
    }

    const availableBalance = (leaveBalance.allocated || 0) + (leaveBalance.carriedForward || 0) - (leaveBalance.used || 0) - (leaveBalance.pending || 0);
    if (totalDays > availableBalance && !req.body.force) {
      return res.status(400).json({
        success: false,
        error: `Insufficient leave balance. Available: ${availableBalance}, Requested: ${totalDays}`
      });
    }

    // Construct approval steps
    const approvals = [{
      level: 1,
      approver: employee.reportingManager || null,
      approverRole: employee.reportingManager ? 'dept_manager' : 'company_admin',
      status: 'pending'
    }];

    if (leaveType.approvalLevels === 2) {
      approvals.push({
        level: 2,
        approver: null,
        approverRole: 'hr_manager',
        status: 'pending'
      });
    }

    // Create leave request
    const leave = new Leave({
      employee: employeeId,
      organization: employee.organization,
      leaveType: leaveTypeId,
      startDate: start,
      endDate: end,
      totalDays,
      reason: reason || 'Personal Leave',
      notes: notes || null,
      emergencyContact,
      handover,
      documents,
      approvalLevel: leaveType.approvalLevels || 1,
      approvals,
      branch: employee.branch,
      department: employee.department,
      team: employee.team,
      createdBy: req.user.userId
    });

    await leave.save();

    // Update pending balance
    leaveBalance.pending = (leaveBalance.pending || 0) + totalDays;
    await leaveBalance.save();

    // Send notification
    try {
      const managerIds = leave.approvals.map(a => a.approver).filter(Boolean);
      await NotificationService.notifyLeaveRequest(leave._id, employeeId, managerIds);
    } catch (notifErr) {
      console.warn('⚠️ Notification skipped:', notifErr.message);
    }

    // Populate for response
    await leave.populate('employee', 'firstName lastName fullName email employeeId profilePhoto');
    await leave.populate('leaveType', 'name code');
    await leave.populate('organization', 'name');
    await leave.populate('branch', 'name');
    await leave.populate('department', 'name');
    await leave.populate('team', 'name');
    await leave.populate('approvals.approver', 'fullName email');

    res.status(201).json({
      success: true,
      message: 'Leave request created successfully',
      data: { leave }
    });
  } catch (error) {
    console.error('❌ Create Leave Request Error:', error.message);
    res.status(500).json({
      success: false,
      error: 'Failed to create leave request',
      details: error.message
    });
  }
};

// Get Leave Requests
const getLeaveRequests = async (req, res) => {
  try {
    const tenantOrg = getTenantOrg(req);
    const { 
      employee, 
      organization, 
      department, 
      team, 
      status, 
      leaveType,
      startDate, 
      endDate, 
      page = 1, 
      limit = 50 
    } = req.query;
    
    const query = {};
    if (tenantOrg) {
      query.organization = tenantOrg;
    } else if (organization) {
      query.organization = organization;
    }

    if (req.user?.role === 'employee') {
      const myEmp = await Employee.findOne({ user: req.user.userId });
      if (myEmp) {
        query.employee = myEmp._id;
      }
    } else if (employee) {
      query.employee = employee;
    }

    if (department) query.department = department;
    if (team) query.team = team;
    if (status) query.status = status;
    if (leaveType) query.leaveType = leaveType;
    
    if (startDate && endDate) {
      query.startDate = { $gte: new Date(startDate) };
      query.endDate = { $lte: new Date(endDate) };
    }

    const leaves = await Leave.find(query)
      .populate('employee', 'firstName lastName fullName email employeeId profilePhoto')
      .populate('leaveType', 'name code isPaid annualLimit')
      .populate('organization', 'name')
      .populate('branch', 'name')
      .populate('department', 'name')
      .populate('team', 'name')
      .populate('approvals.approver', 'fullName email')
      .sort({ createdAt: -1 })
      .limit(parseInt(limit))
      .skip((parseInt(page) - 1) * parseInt(limit));

    const total = await Leave.countDocuments(query);

    res.status(200).json({
      success: true,
      data: {
        leaves,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / limit)
        }
      }
    });
  } catch (error) {
    console.error('❌ Get Leave Requests Error:', error.message);
    res.status(500).json({
      success: false,
      error: 'Failed to get leave requests',
      details: error.message
    });
  }
};

// Get Leave by ID
const getLeaveById = async (req, res) => {
  try {
    const leave = await Leave.findById(req.params.id)
      .populate('employee', 'firstName lastName fullName email employeeId profilePhoto')
      .populate('leaveType', 'name code isPaid annualLimit')
      .populate('organization', 'name')
      .populate('branch', 'name')
      .populate('department', 'name')
      .populate('team', 'name')
      .populate('approvals.approver', 'fullName email')
      .populate('handover.to', 'fullName email');

    if (!leave) {
      return res.status(404).json({
        success: false,
        error: 'Leave request not found'
      });
    }

    res.status(200).json({
      success: true,
      data: { leave }
    });
  } catch (error) {
    console.error('❌ Get Leave Error:', error.message);
    res.status(500).json({
      success: false,
      error: 'Failed to get leave',
      details: error.message
    });
  }
};

// Approve/Reject Leave
const handleLeaveApproval = async (req, res) => {
  try {
    const { approvalLevel, status, comments } = req.body;
    
    const leave = await Leave.findById(req.params.id);
    if (!leave) {
      return res.status(404).json({
        success: false,
        error: 'Leave request not found'
      });
    }

    if (leave.status !== 'pending') {
      return res.status(400).json({
        success: false,
        error: `Leave request is already ${leave.status}`
      });
    }

    // Find the approval step or pick pending
    let approval = null;
    if (approvalLevel) {
      approval = leave.approvals.find(a => a.level === approvalLevel);
    }
    if (!approval) {
      approval = leave.approvals.find(a => a.status === 'pending') || leave.approvals[0];
    }

    if (approval) {
      approval.status = status;
      approval.comments = comments || (status === 'approved' ? 'Approved' : 'Rejected');
      approval.actionDate = new Date();
      const empUser = await Employee.findOne({ user: req.user.userId });
      approval.approver = empUser ? empUser._id : null;
    }

    const currentYear = new Date().getFullYear();
    const leaveBalance = await LeaveBalance.findOne({
      employee: leave.employee,
      leaveType: leave.leaveType,
      year: currentYear
    });

    if (status === 'rejected') {
      leave.status = 'rejected';
      leave.rejectionReason = comments || 'Rejected by administrator/manager';
      
      // Restore pending balance
      if (leaveBalance) {
        leaveBalance.pending = Math.max(0, (leaveBalance.pending || 0) - leave.totalDays);
        await leaveBalance.save();
      }
    } else if (status === 'approved') {
      const isAdmin = ['super_admin', 'company_admin', 'hr_manager'].includes(req.user.role);
      const allApprovalsComplete = leave.approvals.every(a => a.status === 'approved');

      if (allApprovalsComplete || isAdmin) {
        if (isAdmin) {
          leave.approvals.forEach(a => {
            if (a.status === 'pending') a.status = 'approved';
          });
        }

        leave.status = 'approved';
        leave.approvedBy = req.user.userId;
        leave.approvedAt = new Date();
        leave.balanceDeducted = true;
        leave.balanceDeductedAt = new Date();

        if (leaveBalance) {
          leaveBalance.pending = Math.max(0, (leaveBalance.pending || 0) - leave.totalDays);
          leaveBalance.used = (leaveBalance.used || 0) + leave.totalDays;
          
          leaveBalance.balanceHistory.push({
            action: 'used',
            days: leave.totalDays,
            previousBalance: leaveBalance.used - leave.totalDays,
            newBalance: leaveBalance.used,
            reference: leave._id,
            notes: `Leave approved: ${leave.reason || 'Approved'}`,
            updatedBy: req.user.userId
          });
          
          await leaveBalance.save();
        }

        // Update attendance records to on_leave
        await updateAttendanceForLeave(leave);
      }
    }

    await leave.save();

    // Send notification
    try {
      if (status === 'approved') {
        await NotificationService.notifyLeaveApproved(leave._id, leave.employee);
      } else if (status === 'rejected') {
        await NotificationService.notifyLeaveRejected(leave._id, leave.employee, comments);
      }
    } catch (notifErr) {
      console.warn('⚠️ Notification skipped:', notifErr.message);
    }

    await leave.populate('employee', 'firstName lastName fullName email employeeId profilePhoto');
    await leave.populate('leaveType', 'name code');
    await leave.populate('approvals.approver', 'fullName email');

    res.status(200).json({
      success: true,
      message: `Leave ${status} successfully`,
      data: { leave }
    });
  } catch (error) {
    console.error('❌ Handle Leave Approval Error:', error.message);
    res.status(500).json({
      success: false,
      error: 'Failed to handle leave approval',
      details: error.message
    });
  }
};

// Cancel Leave
const cancelLeave = async (req, res) => {
  try {
    const { reason } = req.body;
    
    const leave = await Leave.findById(req.params.id);
    if (!leave) {
      return res.status(404).json({
        success: false,
        error: 'Leave request not found'
      });
    }

    if (leave.status === 'cancelled' || leave.status === 'withdrawn') {
      return res.status(400).json({
        success: false,
        error: 'Leave is already cancelled or withdrawn'
      });
    }

    const previousStatus = leave.status;
    leave.status = 'cancelled';
    leave.cancellationReason = reason || 'Cancelled by user';
    leave.cancelledBy = req.user.userId;
    leave.cancelledAt = new Date();

    const currentYear = new Date().getFullYear();
    const leaveBalance = await LeaveBalance.findOne({
      employee: leave.employee,
      leaveType: leave.leaveType,
      year: currentYear
    });

    if (leaveBalance) {
      if (previousStatus === 'approved' && leave.balanceDeducted) {
        leaveBalance.used = Math.max(0, (leaveBalance.used || 0) - leave.totalDays);
        leaveBalance.balanceHistory.push({
          action: 'refunded',
          days: leave.totalDays,
          previousBalance: leaveBalance.used + leave.totalDays,
          newBalance: leaveBalance.used,
          reference: leave._id,
          notes: `Leave cancelled refund: ${reason || 'Cancelled'}`,
          updatedBy: req.user.userId
        });
        await leaveBalance.save();
      } else if (previousStatus === 'pending') {
        leaveBalance.pending = Math.max(0, (leaveBalance.pending || 0) - leave.totalDays);
        await leaveBalance.save();
      }
    }

    await leave.save();

    res.status(200).json({
      success: true,
      message: 'Leave cancelled successfully',
      data: { leave }
    });
  } catch (error) {
    console.error('❌ Cancel Leave Error:', error.message);
    res.status(500).json({
      success: false,
      error: 'Failed to cancel leave',
      details: error.message
    });
  }
};

// Delete Leave Request
const deleteLeaveRequest = async (req, res) => {
  try {
    const tenantOrg = getTenantOrg(req);
    const query = { _id: req.params.id };
    if (tenantOrg) query.organization = tenantOrg;

    const leave = await Leave.findOne(query);
    if (!leave) {
      return res.status(404).json({
        success: false,
        error: 'Leave request not found'
      });
    }

    // Adjust balance before deleting
    const currentYear = new Date().getFullYear();
    const leaveBalance = await LeaveBalance.findOne({
      employee: leave.employee,
      leaveType: leave.leaveType,
      year: currentYear
    });

    if (leaveBalance) {
      if (leave.status === 'pending') {
        leaveBalance.pending = Math.max(0, (leaveBalance.pending || 0) - leave.totalDays);
        await leaveBalance.save();
      } else if (leave.status === 'approved' && leave.balanceDeducted) {
        leaveBalance.used = Math.max(0, (leaveBalance.used || 0) - leave.totalDays);
        await leaveBalance.save();
      }
    }

    await Leave.findByIdAndDelete(leave._id);

    res.status(200).json({
      success: true,
      message: 'Leave request deleted successfully'
    });
  } catch (error) {
    console.error('❌ Delete Leave Request Error:', error.message);
    res.status(500).json({
      success: false,
      error: 'Failed to delete leave request',
      details: error.message
    });
  }
};

// Helper function to update attendance for approved leave
const updateAttendanceForLeave = async (leave) => {
  try {
    const start = new Date(leave.startDate);
    const end = new Date(leave.endDate);
    
    const current = new Date(start);
    while (current <= end) {
      const existingAttendance = await Attendance.findOne({
        employee: leave.employee,
        date: current
      });

      if (existingAttendance) {
        existingAttendance.status = 'on_leave';
        existingAttendance.leaveApplication = leave._id;
        await existingAttendance.save();
      } else {
        const attendance = new Attendance({
          employee: leave.employee,
          organization: leave.organization,
          date: new Date(current),
          status: 'on_leave',
          leaveApplication: leave._id,
          branch: leave.branch,
          department: leave.department,
          team: leave.team
        });
        await attendance.save();
      }

      current.setDate(current.getDate() + 1);
    }
  } catch (error) {
    console.error('❌ Update Attendance for Leave Error:', error.message);
  }
};

module.exports = {
  // Leave Type
  createLeaveType,
  getAllLeaveTypes,
  updateLeaveType,
  deleteLeaveType,
  
  // Leave Balance
  initializeLeaveBalance,
  getLeaveBalance,
  updateLeaveBalance,
  
  // Leave Request
  createLeaveRequest,
  getLeaveRequests,
  getLeaveById,
  handleLeaveApproval,
  cancelLeave,
  deleteLeaveRequest
};
