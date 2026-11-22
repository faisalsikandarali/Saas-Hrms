/**
 * AI Copilot Security & Role-Gated Tools Engine
 * Enforces:
 * 1. Multi-Tenant Isolation (organization scoping on every query)
 * 2. Role-Based Access Control (RBAC): Employees can only see their own records.
 * 3. Zero Credential Exposure (password and sensitive tokens are completely excluded)
 */

const mongoose = require('mongoose');
const User = require('../../models/User');
const Employee = require('../../models/Employee');
const Attendance = require('../../models/Attendance');
const Leave = require('../../models/Leave');
const LeaveBalance = require('../../models/LeaveBalance');
const Payroll = require('../../models/Payroll');
const Department = require('../../models/Department');

class AIToolsService {
  /**
   * Resolve calling user context and linked Employee document
   */
  async resolveContext(user) {
    const dbUser = await User.findById(user.userId).select('-password');
    if (!dbUser) {
      throw new Error("User record not found");
    }

    const orgId = dbUser.organization || user.organization;
    
    // Find linked employee record (by user reference or email)
    let linkedEmployee = await Employee.findOne({ user: dbUser._id }).select('-documents');
    if (!linkedEmployee && dbUser.email) {
      linkedEmployee = await Employee.findOne({ email: dbUser.email }).select('-documents');
    }

    return {
      user: dbUser,
      organizationId: orgId,
      role: dbUser.role,
      employee: linkedEmployee
    };
  }

  /**
   * Tool 1: Attendance Insights
   * Resolves check-ins, late days, and attendance summary with strict role enforcement.
   */
  async getAttendanceInsights(context, { targetName, days = 30 } = {}) {
    const { role, organizationId, employee } = context;
    const sinceDate = new Date();
    sinceDate.setDate(sinceDate.getDate() - (days || 30));

    // Base query scoped to organization
    const query = {
      organization: organizationId,
      date: { $gte: sinceDate }
    };

    const isPrivileged = ['hr_manager', 'super_admin', 'ceo_analytics', 'dept_manager'].includes(role);

    // If regular employee, FORCE to their own employee ID only
    if (!isPrivileged) {
      if (!employee) {
        return { error: "No employee profile linked to your user account." };
      }
      query.employee = employee._id;
    } else if (targetName && targetName.trim()) {
      // HR/Admin searching for a specific employee
      const searchRegex = new RegExp(targetName.trim(), 'i');
      const foundEmployees = await Employee.find({
        organization: organizationId,
        $or: [
          { firstName: searchRegex },
          { lastName: searchRegex },
          { employeeId: searchRegex }
        ]
      }).select('_id firstName lastName employeeId');

      if (!foundEmployees || foundEmployees.length === 0) {
        return { message: `Koi employee '${targetName}' ke naam se nahi mila is organization mein.` };
      }

      query.employee = { $in: foundEmployees.map(e => e._id) };
    }

    // Fetch attendance records
    const records = await Attendance.find(query)
      .populate('employee', 'firstName lastName employeeId department')
      .populate('shift', 'name startTime endTime')
      .sort({ date: -1 })
      .limit(60);

    const totalDays = records.length;
    const presentDays = records.filter(r => r.status === 'present' || r.checkIn?.time).length;
    const lateDays = records.filter(r => r.status === 'late' || (r.checkIn?.time && r.lateMinutes > 0)).length;
    const halfDays = records.filter(r => r.status === 'half_day').length;

    // Recent 5 entries for detail
    const recentLogs = records.slice(0, 5).map(r => ({
      date: r.date ? r.date.toISOString().split('T')[0] : 'N/A',
      employee: r.employee ? `${r.employee.firstName} ${r.employee.lastName} (${r.employee.employeeId})` : 'Self',
      status: r.status,
      checkIn: r.checkIn?.time ? new Date(r.checkIn.time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'N/A',
      checkOut: r.checkOut?.time ? new Date(r.checkOut.time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'N/A',
      lateMinutes: r.lateMinutes || 0
    }));

    return {
      period: `Last ${days} days`,
      target: !isPrivileged ? "Your Personal Record" : (targetName ? `Employee '${targetName}'` : "Company Overview"),
      summary: {
        totalRecordedDays: totalDays,
        presentDays,
        lateArrivals: lateDays,
        halfDays
      },
      recentLogs
    };
  }

  /**
   * Tool 2: Leave & Balance Insights
   */
  async getLeaveInsights(context, { targetName } = {}) {
    const { role, organizationId, employee } = context;
    const isPrivileged = ['hr_manager', 'super_admin', 'ceo_analytics', 'dept_manager'].includes(role);

    // If regular employee, only show their own balances and requests
    if (!isPrivileged) {
      if (!employee) {
        return { error: "No employee profile linked to your user account." };
      }

      const balances = await LeaveBalance.find({
        organization: organizationId,
        employee: employee._id
      }).populate('leaveType', 'name code');

      const recentApplications = await Leave.find({
        organization: organizationId,
        employee: employee._id
      })
      .populate('leaveType', 'name')
      .sort({ createdAt: -1 })
      .limit(5);

      return {
        scope: "Personal Leaves",
        balances: balances.map(b => ({
          leaveType: b.leaveType?.name || 'General',
          allocated: b.allocated || 0,
          used: b.used || 0,
          remaining: b.remaining || 0,
          pending: b.pending || 0
        })),
        recentApplications: recentApplications.map(a => ({
          type: a.leaveType?.name,
          startDate: a.startDate?.toISOString().split('T')[0],
          endDate: a.endDate?.toISOString().split('T')[0],
          days: a.totalDays,
          status: a.status,
          reason: a.reason
        }))
      };
    }

    // Privileged HR/Admin view
    let targetEmployeeId = null;
    let targetEmployeeName = null;

    if (targetName && targetName.trim()) {
      const searchRegex = new RegExp(targetName.trim(), 'i');
      const found = await Employee.findOne({
        organization: organizationId,
        $or: [{ firstName: searchRegex }, { lastName: searchRegex }, { employeeId: searchRegex }]
      });

      if (found) {
        targetEmployeeId = found._id;
        targetEmployeeName = `${found.firstName} ${found.lastName}`;
      }
    }

    if (targetEmployeeId) {
      const balances = await LeaveBalance.find({
        organization: organizationId,
        employee: targetEmployeeId
      }).populate('leaveType', 'name');

      return {
        scope: `Employee ${targetEmployeeName}`,
        balances: balances.map(b => ({
          leaveType: b.leaveType?.name || 'General',
          allocated: b.allocated || 0,
          used: b.used || 0,
          remaining: b.remaining || 0
        }))
      };
    }

    // Company-wide pending leaves for HR
    const pendingLeaves = await Leave.find({
      organization: organizationId,
      status: { $in: ['pending', 'submitted', 'in_review'] }
    })
    .populate('employee', 'firstName lastName employeeId department')
    .populate('leaveType', 'name')
    .sort({ createdAt: -1 })
    .limit(10);

    return {
      scope: "Company-Wide Pending Leaves",
      totalPending: pendingLeaves.length,
      pendingRequests: pendingLeaves.map(l => ({
        employee: l.employee ? `${l.employee.firstName} ${l.employee.lastName}` : 'N/A',
        type: l.leaveType?.name || 'Leave',
        days: l.totalDays,
        startDate: l.startDate?.toISOString().split('T')[0],
        status: l.status,
        reason: l.reason
      }))
    };
  }

  /**
   * Tool 3: Payroll & Compensation Insights (Strict Privacy Guard)
   */
  async getPayrollInsights(context, { targetName } = {}) {
    const { role, organizationId, employee } = context;
    const isPrivileged = ['hr_manager', 'super_admin', 'payroll_finance', 'ceo_analytics'].includes(role);

    // Regular employee: ONLY see their own salary structure / payroll
    if (!isPrivileged) {
      if (!employee) {
        return { error: "No employee profile linked to your user account." };
      }

      const payrollRecord = await Payroll.findOne({
        organization: organizationId,
        employee: employee._id
      }).sort({ 'period.year': -1, 'period.month': -1 });

      return {
        scope: "Your Personal Salary Info",
        salaryOverview: {
          basicSalary: employee.salary?.basic || 0,
          allowances: employee.salary?.allowances || 0,
          deductions: employee.salary?.deductions || 0,
          currency: employee.salary?.currency || 'PKR'
        },
        latestPayroll: payrollRecord ? {
          period: `${payrollRecord.period?.month}/${payrollRecord.period?.year}`,
          grossPay: payrollRecord.grossPay,
          netPay: payrollRecord.netPay,
          status: payrollRecord.status
        } : "No processed payroll slip found for current month."
      };
    }

    // Privileged: Summary of organization payroll
    const count = await Employee.countDocuments({ organization: organizationId, employmentStatus: 'active' });
    const latestPayrolls = await Payroll.find({ organization: organizationId })
      .sort({ createdAt: -1 })
      .limit(5)
      .populate('employee', 'firstName lastName employeeId');

    return {
      scope: "Organization Payroll Analytics",
      totalActiveEmployees: count,
      recentProcessedCount: latestPayrolls.length,
      sampleRecentRecords: latestPayrolls.map(p => ({
        employee: p.employee ? `${p.employee.firstName} ${p.employee.lastName}` : 'N/A',
        grossPay: p.grossPay,
        netPay: p.netPay,
        status: p.status
      }))
    };
  }

  /**
   * Tool 4: Organization & Workforce Overview (HR/Admin only)
   */
  async getCompanyOverview(context) {
    const { role, organizationId } = context;
    const isPrivileged = ['hr_manager', 'super_admin', 'ceo_analytics', 'dept_manager'].includes(role);

    if (!isPrivileged) {
      return {
        message: "Aapka role Employee hai. Company-wide stats sirf HR Manager aur Admins ke liye available hain."
      };
    }

    const totalEmployees = await Employee.countDocuments({ organization: organizationId, employmentStatus: 'active' });
    const departments = await Department.find({ organization: organizationId }).select('name');
    
    // Today's attendance snapshot
    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);
    const todayEnd = new Date();
    todayEnd.setHours(23, 59, 59, 999);

    const todayAttendanceCount = await Attendance.countDocuments({
      organization: organizationId,
      date: { $gte: todayStart, $lte: todayEnd },
      'checkIn.time': { $exists: true }
    });

    return {
      organizationStats: {
        totalActiveEmployees: totalEmployees,
        totalDepartments: departments.length,
        departmentList: departments.map(d => d.name),
        todayCheckedInEmployees: todayAttendanceCount,
        absentEstimate: Math.max(0, totalEmployees - todayAttendanceCount)
      }
    };
  }
}

const aiToolsService = new AIToolsService();
module.exports = aiToolsService;
