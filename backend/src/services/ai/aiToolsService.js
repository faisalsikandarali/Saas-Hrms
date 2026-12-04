/**
 * AI Copilot Security & Role-Gated Tools Engine (Prisma / MySQL)
 */
const { prisma } = require('../../config/prisma');

class AIToolsService {
  async resolveContext(user) {
    const dbUser = await prisma.user.findUnique({
      where: { id: user.userId },
      select: { id: true, name: true, email: true, role: true, organizationId: true, departmentId: true }
    });
    if (!dbUser) {
      throw new Error('User record not found');
    }

    const orgId = dbUser.organizationId || user.organization;

    let linkedEmployee = await prisma.employee.findFirst({
      where: { userId: dbUser.id }
    });
    if (!linkedEmployee && dbUser.email) {
      linkedEmployee = await prisma.employee.findFirst({
        where: { email: dbUser.email }
      });
    }

    return {
      user: dbUser,
      organizationId: orgId,
      role: dbUser.role,
      employee: linkedEmployee
    };
  }

  async getAttendanceInsights(context, { targetName, days = 30 } = {}) {
    const { role, organizationId, employee } = context;
    const sinceDate = new Date();
    sinceDate.setDate(sinceDate.getDate() - (days || 30));

    const where = {
      organizationId,
      date: { gte: sinceDate }
    };

    const isPrivileged = ['hr_manager', 'super_admin', 'company_admin', 'ceo_analytics', 'dept_manager'].includes(role);

    if (!isPrivileged) {
      if (!employee) return { error: 'No employee profile linked to your user account.' };
      where.employeeId = employee.id;
    } else if (targetName && targetName.trim()) {
      const term = targetName.trim();
      const foundEmployees = await prisma.employee.findMany({
        where: {
          organizationId,
          OR: [
            { firstName: { contains: term } },
            { lastName: { contains: term } },
            { employeeId: { contains: term } }
          ]
        },
        select: { id: true, firstName: true, lastName: true, employeeId: true }
      });

      if (!foundEmployees || foundEmployees.length === 0) {
        return { message: `Koi employee '${targetName}' ke naam se nahi mila is organization mein.` };
      }
      where.employeeId = { in: foundEmployees.map(e => e.id) };
    }

    const records = await prisma.attendance.findMany({
      where,
      include: {
        employee: { select: { firstName: true, lastName: true, employeeId: true } },
        shift: { select: { name: true, startTime: true, endTime: true } }
      },
      orderBy: { date: 'desc' },
      take: 60
    });

    const totalDays = records.length;
    const presentDays = records.filter(r => r.status === 'present' || r.checkIn?.time).length;
    const lateDays = records.filter(r => r.status === 'late' || r.lateArrival?.isLate).length;
    const halfDays = records.filter(r => r.status === 'half_day').length;

    const recentLogs = records.slice(0, 5).map(r => ({
      date: r.date ? r.date.toISOString().split('T')[0] : 'N/A',
      employee: r.employee ? `${r.employee.firstName} ${r.employee.lastName} (${r.employee.employeeId})` : 'Self',
      status: r.status,
      checkIn: r.checkIn?.time ? new Date(r.checkIn.time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'N/A',
      checkOut: r.checkOut?.time ? new Date(r.checkOut.time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'N/A',
      lateMinutes: r.lateArrival?.minutes || 0
    }));

    return {
      period: `Last ${days} days`,
      target: !isPrivileged ? 'Your Personal Record' : (targetName ? `Employee '${targetName}'` : 'Company Overview'),
      summary: { totalRecordedDays: totalDays, presentDays, lateArrivals: lateDays, halfDays },
      recentLogs
    };
  }

  async getLeaveInsights(context, { targetName } = {}) {
    const { role, organizationId, employee } = context;
    const isPrivileged = ['hr_manager', 'super_admin', 'company_admin', 'ceo_analytics', 'dept_manager'].includes(role);

    if (!isPrivileged) {
      if (!employee) return { error: 'No employee profile linked to your user account.' };

      const [balances, recentApplications] = await Promise.all([
        prisma.leaveBalance.findMany({
          where: { organizationId, employeeId: employee.id },
          include: { leaveType: { select: { name: true, code: true } } }
        }),
        prisma.leave.findMany({
          where: { organizationId, employeeId: employee.id },
          include: { leaveType: { select: { name: true } } },
          orderBy: { createdAt: 'desc' },
          take: 5
        })
      ]);

      return {
        scope: 'Personal Leaves',
        balances: balances.map(b => ({
          leaveType: b.leaveType?.name || 'General',
          allocated: b.allocated || 0,
          used: b.used || 0,
          remaining: Math.max(0, (b.allocated || 0) - (b.used || 0) - (b.pending || 0)),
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

    let targetEmployeeId = null;
    let targetEmployeeName = null;

    if (targetName && targetName.trim()) {
      const term = targetName.trim();
      const found = await prisma.employee.findFirst({
        where: {
          organizationId,
          OR: [{ firstName: { contains: term } }, { lastName: { contains: term } }, { employeeId: { contains: term } }]
        }
      });
      if (found) {
        targetEmployeeId = found.id;
        targetEmployeeName = `${found.firstName} ${found.lastName}`;
      }
    }

    if (targetEmployeeId) {
      const balances = await prisma.leaveBalance.findMany({
        where: { organizationId, employeeId: targetEmployeeId },
        include: { leaveType: { select: { name: true } } }
      });

      return {
        scope: `Employee ${targetEmployeeName}`,
        balances: balances.map(b => ({
          leaveType: b.leaveType?.name || 'General',
          allocated: b.allocated || 0,
          used: b.used || 0,
          remaining: Math.max(0, (b.allocated || 0) - (b.used || 0) - (b.pending || 0))
        }))
      };
    }

    const pendingLeaves = await prisma.leave.findMany({
      where: { organizationId, status: { in: ['pending', 'submitted', 'in_review'] } },
      include: {
        employee: { select: { firstName: true, lastName: true, employeeId: true } },
        leaveType: { select: { name: true } }
      },
      orderBy: { createdAt: 'desc' },
      take: 10
    });

    return {
      scope: 'Company-Wide Pending Leaves',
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

  async getPayrollInsights(context) {
    const { role, organizationId, employee } = context;
    const isPrivileged = ['hr_manager', 'super_admin', 'company_admin', 'payroll_finance', 'ceo_analytics'].includes(role);

    if (!isPrivileged) {
      if (!employee) return { error: 'No employee profile linked to your user account.' };

      const payrollRecord = await prisma.payroll.findFirst({
        where: { organizationId, employeeId: employee.id },
        orderBy: { createdAt: 'desc' }
      });

      return {
        scope: 'Your Personal Salary Info',
        salaryOverview: {
          basicSalary: employee.salary?.basic || 0,
          allowances: employee.salary?.allowances || 0,
          deductions: employee.salary?.deductions || 0,
          currency: employee.salary?.currency || 'PKR'
        },
        latestPayroll: payrollRecord ? {
          grossPay: payrollRecord.earnings?.grossSalary || 0,
          netPay: payrollRecord.netSalary,
          status: payrollRecord.status
        } : 'No processed payroll slip found for current month.'
      };
    }

    const [count, latestPayrolls] = await Promise.all([
      prisma.employee.count({ where: { organizationId, employmentStatus: 'active' } }),
      prisma.payroll.findMany({
        where: { organizationId },
        orderBy: { createdAt: 'desc' },
        take: 5,
        include: { employee: { select: { firstName: true, lastName: true, employeeId: true } } }
      })
    ]);

    return {
      scope: 'Organization Payroll Analytics',
      totalActiveEmployees: count,
      recentProcessedCount: latestPayrolls.length,
      sampleRecentRecords: latestPayrolls.map(p => ({
        employee: p.employee ? `${p.employee.firstName} ${p.employee.lastName}` : 'N/A',
        grossPay: p.earnings?.grossSalary || 0,
        netPay: p.netSalary,
        status: p.status
      }))
    };
  }

  async getCompanyOverview(context) {
    const { role, organizationId } = context;
    const isPrivileged = ['hr_manager', 'super_admin', 'company_admin', 'ceo_analytics', 'dept_manager'].includes(role);

    if (!isPrivileged) {
      return { message: 'Aapka role Employee hai. Company-wide stats sirf HR Manager aur Admins ke liye available hain.' };
    }

    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);
    const todayEnd = new Date();
    todayEnd.setHours(23, 59, 59, 999);

    const [totalEmployees, departments, todayAttendanceCount] = await Promise.all([
      prisma.employee.count({ where: { organizationId, employmentStatus: 'active' } }),
      prisma.department.findMany({ where: { organizationId }, select: { name: true } }),
      prisma.attendance.count({
        where: {
          organizationId,
          date: { gte: todayStart, lte: todayEnd }
        }
      })
    ]);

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
