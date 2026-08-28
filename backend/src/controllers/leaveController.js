const LeaveType = require('../models/LeaveType');
const LeaveBalance = require('../models/LeaveBalance');
const Leave = require('../models/Leave');
const Attendance = require('../models/Attendance');
const Employee = require('../models/Employee');
const NotificationService = require('../services/notificationService');

// ============ Leave Type Management ============

// Create Leave Type
const createLeaveType = async (req, res) => {
  try {
    const leaveTypeData = {
      ...req.body,
      createdBy: req.user.userId
    };

    const leaveType = new LeaveType(leaveTypeData);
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
    const { organization, status, page = 1, limit = 10 } = req.query;
    
    const query = {};
    if (organization) query.organization = organization;
    if (status) query.status = status;

    const leaveTypes = await LeaveType.find(query)
      .populate('organization', 'name')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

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
    const leaveType = await LeaveType.findByIdAndUpdate(
      req.params.id,
      { ...req.body, updatedAt: Date.now() },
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
    const leaveType = await LeaveType.findByIdAndDelete(req.params.id);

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
    const { employeeId, leaveTypeId, allocated, year } = req.body;

    const currentYear = year || new Date().getFullYear();

    // Check if balance already exists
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

    const leaveBalance = new LeaveBalance({
      employee: employeeId,
      organization: req.body.organizationId,
      leaveType: leaveTypeId,
      allocated: allocated || 0,
      year: currentYear,
      createdBy: req.user.userId
    });

    await leaveBalance.save();

    await leaveBalance.populate('employee', 'fullName email');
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
    const { employeeId, year } = req.query;
    const currentYear = year || new Date().getFullYear();

    const query = { year: currentYear };
    if (employeeId) query.employee = employeeId;

    const leaveBalances = await LeaveBalance.find(query)
      .populate('employee', 'fullName email')
      .populate('leaveType', 'name code isPaid')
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

    // Add to history
    leaveBalance.balanceHistory.push({
      action: 'adjusted',
      days: allocated - previousBalance,
      previousBalance,
      newBalance: allocated,
      notes: notes || 'Balance adjusted',
      updatedBy: req.user.userId
    });

    await leaveBalance.save();

    await leaveBalance.populate('employee', 'fullName email');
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
    const { employeeId, leaveTypeId, startDate, endDate, reason, notes, emergencyContact, handover, documents } = req.body;

    // Calculate total days
    const start = new Date(startDate);
    const end = new Date(endDate);
    const totalDays = Math.ceil((end - start) / (1000 * 60 * 60 * 24)) + 1;

    // Get leave type
    const leaveType = await LeaveType.findById(leaveTypeId);
    if (!leaveType) {
      return res.status(404).json({
        success: false,
        error: 'Leave type not found'
      });
    }

    // Check leave balance
    const currentYear = new Date().getFullYear();
    const leaveBalance = await LeaveBalance.findOne({
      employee: employeeId,
      leaveType: leaveTypeId,
      year: currentYear
    });

    if (!leaveBalance) {
      return res.status(400).json({
        success: false,
        error: 'Leave balance not found for this employee'
      });
    }

    const availableBalance = leaveBalance.allocated + leaveBalance.carriedForward - leaveBalance.used;
    if (totalDays > availableBalance) {
      return res.status(400).json({
        success: false,
        error: `Insufficient leave balance. Available: ${availableBalance}, Requested: ${totalDays}`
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

    // Create leave request
    const leave = new Leave({
      employee: employeeId,
      organization: employee.organization,
      leaveType: leaveTypeId,
      startDate,
      endDate,
      totalDays,
      reason,
      notes,
      emergencyContact,
      handover,
      documents,
      approvalLevel: leaveType.approvalLevels,
      branch: employee.branch,
      department: employee.department,
      team: employee.team,
      createdBy: req.user.userId
    });

    // Add initial approval (Department Manager)
    leave.approvals.push({
      level: 1,
      approver: employee.reportingManager || null,
      approverRole: 'dept_manager',
      status: 'pending'
    });

    // Add second approval if required (HR Manager)
    if (leaveType.approvalLevels === 2) {
      leave.approvals.push({
        level: 2,
        approver: null,
        approverRole: 'hr_manager',
        status: 'pending'
      });
    }

    await leave.save();

    // Update pending balance
    leaveBalance.pending += totalDays;
    await leaveBalance.save();

    // Send notification to managers
    const managerIds = leave.approvals.map(a => a.approver).filter(id => id);
    await NotificationService.notifyLeaveRequest(leave._id, employeeId, managerIds);

    // Populate for response
    await leave.populate('employee', 'fullName email');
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
      limit = 10 
    } = req.query;
    
    const query = {};
    if (employee) query.employee = employee;
    if (organization) query.organization = organization;
    if (department) query.department = department;
    if (team) query.team = team;
    if (status) query.status = status;
    if (leaveType) query.leaveType = leaveType;
    
    if (startDate && endDate) {
      query.startDate = { $gte: new Date(startDate) };
      query.endDate = { $lte: new Date(endDate) };
    }

    const leaves = await Leave.find(query)
      .populate('employee', 'fullName email')
      .populate('leaveType', 'name code')
      .populate('organization', 'name')
      .populate('branch', 'name')
      .populate('department', 'name')
      .populate('team', 'name')
      .populate('approvals.approver', 'fullName email')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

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
      .populate('employee', 'fullName email')
      .populate('leaveType', 'name code')
      .populate('organization', 'name')
      .populate('branch', 'name')
      .populate('department', 'name')
      .populate('team', 'name')
      .populate('approvals.approver', 'fullName email')
      .populate('handover.to', 'fullName email')
      .populate('replacement', 'fullName email');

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
        error: 'Leave request is not in pending status'
      });
    }

    // Find the approval level
    const approval = leave.approvals.find(a => a.level === approvalLevel);
    if (!approval) {
      return res.status(404).json({
        success: false,
        error: 'Approval level not found'
      });
    }

    // Update approval
    approval.status = status;
    approval.comments = comments;
    approval.actionDate = new Date();
    approval.approver = req.user.userId;

    // Check if all approvals are complete
    const allApprovalsComplete = leave.approvals.every(a => a.status !== 'pending');

    if (status === 'rejected') {
      leave.status = 'rejected';
      leave.rejectionReason = comments;
      
      // Restore pending balance
      const currentYear = new Date().getFullYear();
      const leaveBalance = await LeaveBalance.findOne({
        employee: leave.employee,
        leaveType: leave.leaveType,
        year: currentYear
      });
      
      if (leaveBalance) {
        leaveBalance.pending -= leave.totalDays;
        await leaveBalance.save();
      }
    } else if (allApprovalsComplete) {
      leave.status = 'approved';
      
      // Deduct from balance
      const currentYear = new Date().getFullYear();
      const leaveBalance = await LeaveBalance.findOne({
        employee: leave.employee,
        leaveType: leave.leaveType,
        year: currentYear
      });
      
      if (leaveBalance) {
        leaveBalance.pending -= leave.totalDays;
        leaveBalance.used += leave.totalDays;
        leaveBalance.balanceDeducted = true;
        leaveBalance.balanceDeductedAt = new Date();
        
        // Add to history
        leaveBalance.balanceHistory.push({
          action: 'used',
          days: leave.totalDays,
          previousBalance: leaveBalance.used - leave.totalDays,
          newBalance: leaveBalance.used,
          reference: leave._id,
          notes: `Leave approved: ${leave.reason}`,
          updatedBy: req.user.userId
        });
        
        await leaveBalance.save();
      }

      // Update attendance records
      await updateAttendanceForLeave(leave);
    }

    await leave.save();

    // Send notification to employee
    if (status === 'approved') {
      await NotificationService.notifyLeaveApproved(leave._id, leave.employee);
    } else if (status === 'rejected') {
      await NotificationService.notifyLeaveRejected(leave._id, leave.employee, comments);
    }

    await leave.populate('employee', 'fullName email');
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

    leave.status = 'cancelled';
    leave.cancellationReason = reason;
    leave.cancelledBy = req.user.userId;
    leave.cancelledAt = new Date();

    // Restore balance if already deducted
    if (leave.balanceDeducted) {
      const currentYear = new Date().getFullYear();
      const leaveBalance = await LeaveBalance.findOne({
        employee: leave.employee,
        leaveType: leave.leaveType,
        year: currentYear
      });
      
      if (leaveBalance) {
        leaveBalance.used -= leave.totalDays;
        
        // Add to history
        leaveBalance.balanceHistory.push({
          action: 'refunded',
          days: leave.totalDays,
          previousBalance: leaveBalance.used + leave.totalDays,
          newBalance: leaveBalance.used,
          reference: leave._id,
          notes: `Leave cancelled: ${reason}`,
          updatedBy: req.user.userId
        });
        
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

// Helper function to update attendance for approved leave
const updateAttendanceForLeave = async (leave) => {
  try {
    const start = new Date(leave.startDate);
    const end = new Date(leave.endDate);
    
    const current = new Date(start);
    while (current <= end) {
      // Check if attendance exists for this date
      const existingAttendance = await Attendance.findOne({
        employee: leave.employee,
        date: current
      });

      if (existingAttendance) {
        // Update existing attendance
        existingAttendance.status = 'on_leave';
        existingAttendance.leaveApplication = leave._id;
        await existingAttendance.save();
      } else {
        // Create new attendance record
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
  cancelLeave
};