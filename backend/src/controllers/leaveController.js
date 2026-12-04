const NotificationService = require('../services/notificationService');
const { prisma, withCompat, getTenantOrg } = require('../config/prisma');

const LEAVE_INCLUDE = {
  employee: {
    select: {
      id: true, firstName: true, lastName: true, email: true, employeeId: true, profilePhoto: true,
      department: { select: { id: true, name: true } },
      branch: { select: { id: true, name: true } },
      team: { select: { id: true, name: true } }
    }
  },
  leaveType: { select: { id: true, name: true, code: true, isPaid: true, annualLimit: true } },
  organization: { select: { id: true, name: true } }
};

function computeRemaining(bal) {
  if (!bal) return bal;
  const out = withCompat(bal);
  out.remaining = Math.max(0, (out.allocated || 0) + (out.carriedForward || 0) - (out.used || 0) - (out.pending || 0));
  return out;
}

// ============ Leave Type Management ============

const createLeaveType = async (req, res) => {
  try {
    const tenantOrg = getTenantOrg(req);
    let organizationId = tenantOrg || req.body.organization || req.body.organizationId || req.user?.organization;

    if (!organizationId && req.user?.role === 'super_admin') {
      const firstOrg = await prisma.organization.findFirst({ where: { status: 'active' } });
      if (firstOrg) organizationId = firstOrg.id;
    }

    if (!organizationId) {
      return res.status(400).json({ success: false, error: 'Organization is required for leave type' });
    }

    const name = req.body.name?.trim();
    if (!name) {
      return res.status(400).json({ success: false, error: 'Leave type name is required' });
    }

    let code = (req.body.code || name.replace(/[^a-zA-Z0-9]/g, '_')).toUpperCase().trim();
    const existing = await prisma.leaveType.findUnique({ where: { code } });
    if (existing) {
      code = `${code}_${Math.floor(100 + Math.random() * 900)}`;
    }

    const annualLimit = Number(req.body.annualLimit ?? req.body.daysPerYear ?? 14);
    const isPaid = req.body.isPaid !== undefined ? Boolean(req.body.isPaid) : (req.body.paid !== undefined ? Boolean(req.body.paid) : true);
    const requiresApproval = req.body.requiresApproval !== undefined ? Boolean(req.body.requiresApproval) : true;
    const approvalLevels = Number(req.body.approvalLevels || (requiresApproval ? 1 : 1));

    const carryForwardData = {
      enabled: Boolean(req.body.carryForward?.enabled ?? req.body.carryForward ?? false),
      maxDays: Number(req.body.carryForward?.maxDays ?? req.body.maxCarryForwardDays ?? 0),
      expiryMonths: Number(req.body.carryForward?.expiryMonths ?? 12)
    };

    const leaveType = await prisma.leaveType.create({
      data: {
        name,
        code,
        description: req.body.description || null,
        organizationId,
        annualLimit,
        isPaid,
        carryForward: carryForwardData,
        requiresApproval,
        approvalLevels: Math.max(1, approvalLevels),
        status: req.body.status || 'active',
        createdById: req.user.userId
      },
      include: { organization: { select: { id: true, name: true } } }
    });

    res.status(201).json({
      success: true,
      message: 'Leave type created successfully',
      data: { leaveType: withCompat(leaveType) }
    });
  } catch (error) {
    console.error('❌ Create Leave Type Error:', error.message);
    res.status(500).json({ success: false, error: 'Failed to create leave type', details: error.message });
  }
};

const getAllLeaveTypes = async (req, res) => {
  try {
    const tenantOrg = getTenantOrg(req);
    const { organization, status, page = 1, limit = 50 } = req.query;
    const pageNum = parseInt(page) || 1;
    const limitNum = parseInt(limit) || 50;

    const where = {};
    if (tenantOrg) where.organizationId = tenantOrg;
    else if (organization) where.organizationId = organization;
    if (status) where.status = status;

    const [leaveTypes, total] = await Promise.all([
      prisma.leaveType.findMany({
        where,
        include: { organization: { select: { id: true, name: true } } },
        orderBy: { createdAt: 'desc' },
        take: limitNum,
        skip: (pageNum - 1) * limitNum
      }),
      prisma.leaveType.count({ where })
    ]);

    res.status(200).json({
      success: true,
      data: {
        leaveTypes: withCompat(leaveTypes),
        pagination: { page: pageNum, limit: limitNum, total, pages: Math.ceil(total / limitNum) }
      }
    });
  } catch (error) {
    console.error('❌ Get Leave Types Error:', error.message);
    res.status(500).json({ success: false, error: 'Failed to get leave types', details: error.message });
  }
};

const updateLeaveType = async (req, res) => {
  try {
    const tenantOrg = getTenantOrg(req);
    const where = { id: req.params.id };
    if (tenantOrg) where.organizationId = tenantOrg;

    const existing = await prisma.leaveType.findFirst({ where });
    if (!existing) {
      return res.status(404).json({ success: false, error: 'Leave type not found' });
    }

    const allowed = ['name', 'code', 'description', 'annualLimit', 'isPaid', 'carryForward', 'requiresApproval', 'approvalLevels', 'status'];
    const updateData = { updatedById: req.user.userId };
    for (const k of allowed) {
      if (req.body[k] !== undefined) updateData[k] = req.body[k];
    }
    if (req.body.daysPerYear !== undefined && req.body.annualLimit === undefined) {
      updateData.annualLimit = Number(req.body.daysPerYear);
    }
    if (req.body.paid !== undefined && req.body.isPaid === undefined) {
      updateData.isPaid = Boolean(req.body.paid);
    }

    const leaveType = await prisma.leaveType.update({
      where: { id: existing.id },
      data: updateData,
      include: { organization: { select: { id: true, name: true } } }
    });

    res.status(200).json({
      success: true,
      message: 'Leave type updated successfully',
      data: { leaveType: withCompat(leaveType) }
    });
  } catch (error) {
    console.error('❌ Update Leave Type Error:', error.message);
    res.status(500).json({ success: false, error: 'Failed to update leave type', details: error.message });
  }
};

const deleteLeaveType = async (req, res) => {
  try {
    const tenantOrg = getTenantOrg(req);
    const where = { id: req.params.id };
    if (tenantOrg) where.organizationId = tenantOrg;

    const existing = await prisma.leaveType.findFirst({ where });
    if (!existing) {
      return res.status(404).json({ success: false, error: 'Leave type not found' });
    }

    await prisma.leaveType.delete({ where: { id: existing.id } });
    res.status(200).json({ success: true, message: 'Leave type deleted successfully' });
  } catch (error) {
    console.error('❌ Delete Leave Type Error:', error.message);
    res.status(500).json({ success: false, error: 'Failed to delete leave type', details: error.message });
  }
};

// ============ Leave Balance Management ============

const initializeLeaveBalance = async (req, res) => {
  try {
    const employeeId = req.body.employeeId || req.body.employee;
    const leaveTypeId = req.body.leaveTypeId || req.body.leaveType;
    const { allocated, year } = req.body;
    const currentYear = parseInt(year) || new Date().getFullYear();

    const existingBalance = await prisma.leaveBalance.findUnique({
      where: {
        employeeId_leaveTypeId_year: { employeeId, leaveTypeId, year: currentYear }
      }
    });

    if (existingBalance) {
      return res.status(400).json({
        success: false,
        error: 'Leave balance already exists for this employee and leave type'
      });
    }

    const emp = await prisma.employee.findUnique({ where: { id: employeeId } });
    if (!emp) return res.status(404).json({ success: false, error: 'Employee not found' });

    const alloc = Number(allocated) || 14;
    const leaveBalance = await prisma.leaveBalance.create({
      data: {
        employeeId,
        organizationId: emp.organizationId,
        leaveTypeId,
        allocated: alloc,
        remaining: alloc,
        year: currentYear,
        balanceHistory: [],
        createdById: req.user.userId
      },
      include: {
        employee: { select: { id: true, firstName: true, lastName: true, email: true, employeeId: true, profilePhoto: true } },
        leaveType: { select: { id: true, name: true, code: true } },
        organization: { select: { id: true, name: true } }
      }
    });

    res.status(201).json({
      success: true,
      message: 'Leave balance initialized successfully',
      data: { leaveBalance: computeRemaining(leaveBalance) }
    });
  } catch (error) {
    console.error('❌ Initialize Leave Balance Error:', error.message);
    res.status(500).json({ success: false, error: 'Failed to initialize leave balance', details: error.message });
  }
};

const getLeaveBalance = async (req, res) => {
  try {
    const tenantOrg = getTenantOrg(req);
    const currentYear = parseInt(req.query.year) || new Date().getFullYear();
    const where = { year: currentYear };

    if (tenantOrg) where.organizationId = tenantOrg;

    if (req.user?.role === 'employee') {
      const myEmp = await prisma.employee.findFirst({ where: { userId: req.user.userId } });
      if (myEmp) where.employeeId = myEmp.id;
    } else if (req.query.employeeId || req.query.employee) {
      where.employeeId = req.query.employeeId || req.query.employee;
    }

    const leaveBalances = await prisma.leaveBalance.findMany({
      where,
      include: {
        employee: { select: { id: true, firstName: true, lastName: true, email: true, employeeId: true, profilePhoto: true } },
        leaveType: { select: { id: true, name: true, code: true, isPaid: true, annualLimit: true } },
        organization: { select: { id: true, name: true } }
      },
      orderBy: { createdAt: 'desc' }
    });

    res.status(200).json({
      success: true,
      data: { leaveBalances: leaveBalances.map(computeRemaining), year: currentYear }
    });
  } catch (error) {
    console.error('❌ Get Leave Balance Error:', error.message);
    res.status(500).json({ success: false, error: 'Failed to get leave balance', details: error.message });
  }
};

const updateLeaveBalance = async (req, res) => {
  try {
    const { allocated, notes } = req.body;
    const leaveBalance = await prisma.leaveBalance.findUnique({ where: { id: req.params.id } });
    if (!leaveBalance) return res.status(404).json({ success: false, error: 'Leave balance not found' });

    const previousBalance = leaveBalance.allocated;
    const newAllocated = Number(allocated);
    const history = Array.isArray(leaveBalance.balanceHistory) ? [...leaveBalance.balanceHistory] : [];
    history.push({
      date: new Date(),
      action: 'adjusted',
      days: newAllocated - previousBalance,
      previousBalance,
      newBalance: newAllocated,
      notes: notes || 'Balance adjusted',
      updatedBy: req.user.userId
    });

    const updated = await prisma.leaveBalance.update({
      where: { id: leaveBalance.id },
      data: {
        allocated: newAllocated,
        remaining: Math.max(0, newAllocated + (leaveBalance.carriedForward || 0) - (leaveBalance.used || 0) - (leaveBalance.pending || 0)),
        notes: notes !== undefined ? notes : leaveBalance.notes,
        balanceHistory: history,
        updatedById: req.user.userId
      },
      include: {
        employee: { select: { id: true, firstName: true, lastName: true, email: true, employeeId: true, profilePhoto: true } },
        leaveType: { select: { id: true, name: true, code: true } }
      }
    });

    res.status(200).json({
      success: true,
      message: 'Leave balance updated successfully',
      data: { leaveBalance: computeRemaining(updated) }
    });
  } catch (error) {
    console.error('❌ Update Leave Balance Error:', error.message);
    res.status(500).json({ success: false, error: 'Failed to update leave balance', details: error.message });
  }
};

// ============ Leave Request Management ============

const createLeaveRequest = async (req, res) => {
  try {
    let employeeId = req.body.employeeId || req.body.employee;
    const leaveTypeId = req.body.leaveTypeId || req.body.leaveType;
    const { startDate, endDate, reason, notes, emergencyContact, handover, documents } = req.body;

    if (!startDate || !endDate) {
      return res.status(400).json({ success: false, error: 'Start date and end date are required' });
    }

    if (!employeeId && req.user?.role === 'employee') {
      const myEmp = await EmployeeFindByUser(req.user.userId);
      if (myEmp) employeeId = myEmp.id;
    }

    if (!employeeId) return res.status(400).json({ success: false, error: 'Employee is required' });
    if (!leaveTypeId) return res.status(400).json({ success: false, error: 'Leave type is required' });

    const start = new Date(startDate);
    const end = new Date(endDate);
    const calcDays = Math.max(1, Math.ceil((end - start) / (1000 * 60 * 60 * 24)) + 1);
    const totalDays = Number(req.body.totalDays) || calcDays;

    const [leaveType, employee] = await Promise.all([
      prisma.leaveType.findUnique({ where: { id: leaveTypeId } }),
      prisma.employee.findUnique({ where: { id: employeeId } })
    ]);

    if (!leaveType) return res.status(404).json({ success: false, error: 'Leave type not found' });
    if (!employee) return res.status(404).json({ success: false, error: 'Employee not found' });

    const currentYear = new Date().getFullYear();
    let leaveBalance = await prisma.leaveBalance.findUnique({
      where: { employeeId_leaveTypeId_year: { employeeId, leaveTypeId, year: currentYear } }
    });

    if (!leaveBalance) {
      const allocatedLimit = leaveType.annualLimit || totalDays || 15;
      leaveBalance = await prisma.leaveBalance.create({
        data: {
          employeeId,
          organizationId: employee.organizationId,
          leaveTypeId,
          allocated: allocatedLimit,
          used: 0,
          pending: 0,
          remaining: allocatedLimit,
          year: currentYear,
          balanceHistory: [],
          createdById: req.user.userId
        }
      });
    }

    const availableBalance = (leaveBalance.allocated || 0) + (leaveBalance.carriedForward || 0) - (leaveBalance.used || 0) - (leaveBalance.pending || 0);
    if (totalDays > availableBalance && !req.body.force) {
      return res.status(400).json({
        success: false,
        error: `Insufficient leave balance. Available: ${availableBalance}, Requested: ${totalDays}`
      });
    }

    const approvals = [{
      level: 1,
      approver: employee.reportingManagerId || null,
      approverRole: employee.reportingManagerId ? 'dept_manager' : 'company_admin',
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

    const leave = await prisma.$transaction(async (tx) => {
      const created = await tx.leave.create({
        data: {
          employeeId,
          organizationId: employee.organizationId,
          leaveTypeId,
          startDate: start,
          endDate: end,
          totalDays,
          reason: reason || 'Personal Leave',
          notes: notes || null,
          emergencyContact: emergencyContact || {},
          handover: handover || {},
          documents: documents || [],
          approvalLevel: leaveType.approvalLevels || 1,
          approvals,
          createdById: req.user.userId
        },
        include: LEAVE_INCLUDE
      });

      const newPending = (leaveBalance.pending || 0) + totalDays;
      await tx.leaveBalance.update({
        where: { id: leaveBalance.id },
        data: {
          pending: newPending,
          remaining: Math.max(0, (leaveBalance.allocated || 0) + (leaveBalance.carriedForward || 0) - (leaveBalance.used || 0) - newPending)
        }
      });

      return created;
    });

    try {
      const managerIds = approvals.map(a => a.approver).filter(Boolean);
      await NotificationService.notifyLeaveRequest(leave.id, employeeId, managerIds);
    } catch (notifErr) {
      console.warn('⚠️ Notification skipped:', notifErr.message);
    }

    res.status(201).json({
      success: true,
      message: 'Leave request created successfully',
      data: { leave: withCompat(leave) }
    });
  } catch (error) {
    console.error('❌ Create Leave Request Error:', error.message);
    res.status(500).json({ success: false, error: 'Failed to create leave request', details: error.message });
  }
};

async function EmployeeFindByUser(userId) {
  return prisma.employee.findFirst({ where: { userId } });
}

const getLeaveRequests = async (req, res) => {
  try {
    const tenantOrg = getTenantOrg(req);
    const { employee, organization, department, status, leaveType, startDate, endDate, page = 1, limit = 50 } = req.query;
    const pageNum = parseInt(page) || 1;
    const limitNum = parseInt(limit) || 50;

    const where = {};
    if (tenantOrg) where.organizationId = tenantOrg;
    else if (organization) where.organizationId = organization;

    if (req.user?.role === 'employee') {
      const myEmp = await prisma.employee.findFirst({ where: { userId: req.user.userId } });
      if (myEmp) where.employeeId = myEmp.id;
    } else if (employee) {
      where.employeeId = employee;
    }

    if (department) where.employee = { departmentId: department };
    if (status) where.status = status;
    if (leaveType) where.leaveTypeId = leaveType;
    if (startDate && endDate) {
      where.startDate = { gte: new Date(startDate) };
      where.endDate = { lte: new Date(endDate) };
    }

    const [leaves, total] = await Promise.all([
      prisma.leave.findMany({
        where,
        include: LEAVE_INCLUDE,
        orderBy: { createdAt: 'desc' },
        take: limitNum,
        skip: (pageNum - 1) * limitNum
      }),
      prisma.leave.count({ where })
    ]);

    res.status(200).json({
      success: true,
      data: {
        leaves: withCompat(leaves),
        pagination: { page: pageNum, limit: limitNum, total, pages: Math.ceil(total / limitNum) }
      }
    });
  } catch (error) {
    console.error('❌ Get Leave Requests Error:', error.message);
    res.status(500).json({ success: false, error: 'Failed to get leave requests', details: error.message });
  }
};

const getLeaveById = async (req, res) => {
  try {
    const leave = await prisma.leave.findUnique({
      where: { id: req.params.id },
      include: LEAVE_INCLUDE
    });

    if (!leave) return res.status(404).json({ success: false, error: 'Leave request not found' });
    res.status(200).json({ success: true, data: { leave: withCompat(leave) } });
  } catch (error) {
    console.error('❌ Get Leave Error:', error.message);
    res.status(500).json({ success: false, error: 'Failed to get leave', details: error.message });
  }
};

const handleLeaveApproval = async (req, res) => {
  try {
    const { approvalLevel, status, comments } = req.body;
    const leave = await prisma.leave.findUnique({ where: { id: req.params.id } });
    if (!leave) return res.status(404).json({ success: false, error: 'Leave request not found' });

    if (leave.status !== 'pending') {
      return res.status(400).json({ success: false, error: `Leave request is already ${leave.status}` });
    }

    const approvals = Array.isArray(leave.approvals) ? leave.approvals.map(a => ({ ...a })) : [];
    let approval = approvalLevel ? approvals.find(a => a.level === approvalLevel) : null;
    if (!approval) approval = approvals.find(a => a.status === 'pending') || approvals[0];

    const empUser = await prisma.employee.findFirst({ where: { userId: req.user.userId } });
    if (approval) {
      approval.status = status;
      approval.comments = comments || (status === 'approved' ? 'Approved' : 'Rejected');
      approval.actionDate = new Date();
      approval.approver = empUser ? empUser.id : null;
    }

    const currentYear = new Date().getFullYear();
    const leaveBalance = await prisma.leaveBalance.findUnique({
      where: { employeeId_leaveTypeId_year: { employeeId: leave.employeeId, leaveTypeId: leave.leaveTypeId, year: currentYear } }
    });

    let newLeaveStatus = leave.status;
    let rejectionReason = leave.rejectionReason;
    let attendanceMarked = leave.attendanceMarked;

    await prisma.$transaction(async (tx) => {
      if (status === 'rejected') {
        newLeaveStatus = 'rejected';
        rejectionReason = comments || 'Rejected by administrator/manager';
        if (leaveBalance) {
          const newPending = Math.max(0, (leaveBalance.pending || 0) - leave.totalDays);
          await tx.leaveBalance.update({
            where: { id: leaveBalance.id },
            data: {
              pending: newPending,
              remaining: Math.max(0, (leaveBalance.allocated || 0) + (leaveBalance.carriedForward || 0) - (leaveBalance.used || 0) - newPending)
            }
          });
        }
      } else if (status === 'approved') {
        const isAdmin = ['super_admin', 'company_admin', 'hr_manager'].includes(req.user.role);
        const allApprovalsComplete = approvals.every(a => a.status === 'approved');

        if (allApprovalsComplete || isAdmin) {
          if (isAdmin) {
            approvals.forEach(a => {
              if (a.status === 'pending') a.status = 'approved';
            });
          }
          newLeaveStatus = 'approved';
          attendanceMarked = true;

          if (leaveBalance) {
            const newPending = Math.max(0, (leaveBalance.pending || 0) - leave.totalDays);
            const newUsed = (leaveBalance.used || 0) + leave.totalDays;
            const history = Array.isArray(leaveBalance.balanceHistory) ? [...leaveBalance.balanceHistory] : [];
            history.push({
              date: new Date(),
              action: 'used',
              days: leave.totalDays,
              previousBalance: leaveBalance.used || 0,
              newBalance: newUsed,
              reference: leave.id,
              notes: `Leave approved: ${leave.reason || 'Approved'}`,
              updatedBy: req.user.userId
            });

            await tx.leaveBalance.update({
              where: { id: leaveBalance.id },
              data: {
                pending: newPending,
                used: newUsed,
                remaining: Math.max(0, (leaveBalance.allocated || 0) + (leaveBalance.carriedForward || 0) - newUsed - newPending),
                balanceHistory: history
              }
            });
          }
        }
      }

      await tx.leave.update({
        where: { id: leave.id },
        data: {
          approvals,
          status: newLeaveStatus,
          rejectionReason,
          attendanceMarked,
          updatedById: req.user.userId
        }
      });
    });

    if (newLeaveStatus === 'approved') {
      await updateAttendanceForLeave(leave);
    }

    try {
      if (status === 'approved') {
        await NotificationService.notifyLeaveApproved(leave.id, leave.employeeId);
      } else if (status === 'rejected') {
        await NotificationService.notifyLeaveRejected(leave.id, leave.employeeId, comments);
      }
    } catch (notifErr) {
      console.warn('⚠️ Notification skipped:', notifErr.message);
    }

    const updated = await prisma.leave.findUnique({ where: { id: leave.id }, include: LEAVE_INCLUDE });
    res.status(200).json({
      success: true,
      message: `Leave ${status} successfully`,
      data: { leave: withCompat(updated) }
    });
  } catch (error) {
    console.error('❌ Handle Leave Approval Error:', error.message);
    res.status(500).json({ success: false, error: 'Failed to handle leave approval', details: error.message });
  }
};

const cancelLeave = async (req, res) => {
  try {
    const { reason } = req.body;
    const leave = await prisma.leave.findUnique({ where: { id: req.params.id } });
    if (!leave) return res.status(404).json({ success: false, error: 'Leave request not found' });

    if (leave.status === 'cancelled' || leave.status === 'withdrawn') {
      return res.status(400).json({ success: false, error: 'Leave is already cancelled or withdrawn' });
    }

    const previousStatus = leave.status;
    const currentYear = new Date().getFullYear();
    const leaveBalance = await prisma.leaveBalance.findUnique({
      where: { employeeId_leaveTypeId_year: { employeeId: leave.employeeId, leaveTypeId: leave.leaveTypeId, year: currentYear } }
    });

    const updated = await prisma.$transaction(async (tx) => {
      if (leaveBalance) {
        if (previousStatus === 'approved') {
          const newUsed = Math.max(0, (leaveBalance.used || 0) - leave.totalDays);
          const history = Array.isArray(leaveBalance.balanceHistory) ? [...leaveBalance.balanceHistory] : [];
          history.push({
            date: new Date(),
            action: 'refunded',
            days: leave.totalDays,
            previousBalance: leaveBalance.used || 0,
            newBalance: newUsed,
            reference: leave.id,
            notes: `Leave cancelled refund: ${reason || 'Cancelled'}`,
            updatedBy: req.user.userId
          });
          await tx.leaveBalance.update({
            where: { id: leaveBalance.id },
            data: {
              used: newUsed,
              remaining: Math.max(0, (leaveBalance.allocated || 0) + (leaveBalance.carriedForward || 0) - newUsed - (leaveBalance.pending || 0)),
              balanceHistory: history
            }
          });
        } else if (previousStatus === 'pending') {
          const newPending = Math.max(0, (leaveBalance.pending || 0) - leave.totalDays);
          await tx.leaveBalance.update({
            where: { id: leaveBalance.id },
            data: {
              pending: newPending,
              remaining: Math.max(0, (leaveBalance.allocated || 0) + (leaveBalance.carriedForward || 0) - (leaveBalance.used || 0) - newPending)
            }
          });
        }
      }

      return tx.leave.update({
        where: { id: leave.id },
        data: {
          status: 'cancelled',
          cancellationReason: reason || 'Cancelled by user',
          cancelledById: req.user.userId,
          cancelledAt: new Date()
        },
        include: LEAVE_INCLUDE
      });
    });

    res.status(200).json({
      success: true,
      message: 'Leave cancelled successfully',
      data: { leave: withCompat(updated) }
    });
  } catch (error) {
    console.error('❌ Cancel Leave Error:', error.message);
    res.status(500).json({ success: false, error: 'Failed to cancel leave', details: error.message });
  }
};

const deleteLeaveRequest = async (req, res) => {
  try {
    const tenantOrg = getTenantOrg(req);
    const where = { id: req.params.id };
    if (tenantOrg) where.organizationId = tenantOrg;

    const leave = await prisma.leave.findFirst({ where });
    if (!leave) return res.status(404).json({ success: false, error: 'Leave request not found' });

    const currentYear = new Date().getFullYear();
    const leaveBalance = await prisma.leaveBalance.findUnique({
      where: { employeeId_leaveTypeId_year: { employeeId: leave.employeeId, leaveTypeId: leave.leaveTypeId, year: currentYear } }
    });

    await prisma.$transaction(async (tx) => {
      if (leaveBalance) {
        if (leave.status === 'pending') {
          const newPending = Math.max(0, (leaveBalance.pending || 0) - leave.totalDays);
          await tx.leaveBalance.update({
            where: { id: leaveBalance.id },
            data: { pending: newPending }
          });
        } else if (leave.status === 'approved') {
          const newUsed = Math.max(0, (leaveBalance.used || 0) - leave.totalDays);
          await tx.leaveBalance.update({
            where: { id: leaveBalance.id },
            data: { used: newUsed }
          });
        }
      }
      await tx.leave.delete({ where: { id: leave.id } });
    });

    res.status(200).json({ success: true, message: 'Leave request deleted successfully' });
  } catch (error) {
    console.error('❌ Delete Leave Request Error:', error.message);
    res.status(500).json({ success: false, error: 'Failed to delete leave request', details: error.message });
  }
};

const updateAttendanceForLeave = async (leave) => {
  try {
    const start = new Date(leave.startDate);
    start.setHours(0, 0, 0, 0);
    const end = new Date(leave.endDate);
    end.setHours(0, 0, 0, 0);

    const emp = await prisma.employee.findUnique({ where: { id: leave.employeeId } });
    const current = new Date(start);

    while (current <= end) {
      const nextDay = new Date(current);
      nextDay.setDate(nextDay.getDate() + 1);

      const existingAttendance = await prisma.attendance.findFirst({
        where: { employeeId: leave.employeeId, date: { gte: current, lt: nextDay } }
      });

      if (existingAttendance) {
        await prisma.attendance.update({
          where: { id: existingAttendance.id },
          data: { status: 'on_leave', leaveApplicationId: leave.id }
        });
      } else {
        await prisma.attendance.create({
          data: {
            employeeId: leave.employeeId,
            organizationId: leave.organizationId,
            date: new Date(current),
            status: 'on_leave',
            leaveApplicationId: leave.id,
            branchId: emp?.branchId || null,
            departmentId: emp?.departmentId || null,
            teamId: emp?.teamId || null
          }
        });
      }
      current.setDate(current.getDate() + 1);
    }
  } catch (error) {
    console.error('❌ Update Attendance for Leave Error:', error.message);
  }
};

module.exports = {
  createLeaveType,
  getAllLeaveTypes,
  updateLeaveType,
  deleteLeaveType,
  initializeLeaveBalance,
  getLeaveBalance,
  updateLeaveBalance,
  createLeaveRequest,
  getLeaveRequests,
  getLeaveById,
  handleLeaveApproval,
  cancelLeave,
  deleteLeaveRequest
};
