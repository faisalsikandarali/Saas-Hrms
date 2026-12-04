const { prisma, withCompat, getTenantOrg } = require('../config/prisma');

/**
 * Resolve organizationId from query, user context, or default first org.
 */
async function resolveOrgId(req) {
  const fromQuery = req.query?.organization || req.query?.organizationId;
  if (fromQuery) return fromQuery;
  const fromUser = getTenantOrg(req);
  if (fromUser) return fromUser;
  const firstOrg = await prisma.organization.findFirst({ select: { id: true } });
  return firstOrg ? firstOrg.id : null;
}

// Generate Employee Report
const generateEmployeeReport = async (req, res) => {
  try {
    const { organization, department, branch, status, exportFormat = 'pdf' } = req.query;

    const where = {};
    if (organization) where.organizationId = organization;
    if (department) where.departmentId = department;
    if (branch) where.branchId = branch;
    if (status) where.status = status;

    const employees = await prisma.employee.findMany({
      where,
      include: {
        department: { select: { id: true, name: true } },
        designation: { select: { id: true, title: true } },
        branch: { select: { id: true, name: true } },
      },
    });

    const reportData = {
      totalEmployees: employees.length,
      activeEmployees: employees.filter((e) => e.status === 'active').length,
      onLeave: employees.filter((e) => e.status === 'on_leave').length,
      terminated: employees.filter((e) => e.status === 'terminated').length,
      byDepartment: {},
      byBranch: {},
      byEmploymentType: {},
      byGender: {},
      averageTenure: 0,
    };

    employees.forEach((emp) => {
      const dept = emp.department?.name || 'Unassigned';
      reportData.byDepartment[dept] = (reportData.byDepartment[dept] || 0) + 1;

      const br = emp.branch?.name || 'Unassigned';
      reportData.byBranch[br] = (reportData.byBranch[br] || 0) + 1;

      if (emp.employmentType) {
        reportData.byEmploymentType[emp.employmentType] =
          (reportData.byEmploymentType[emp.employmentType] || 0) + 1;
      }

      if (emp.gender) {
        reportData.byGender[emp.gender] = (reportData.byGender[emp.gender] || 0) + 1;
      }
    });

    const orgId = await resolveOrgId(req);
    let report = null;
    if (orgId) {
      report = await prisma.report.create({
        data: {
          organizationId: orgId,
          name: 'Employee Report',
          reportCode: `EMP_REPORT_${Date.now()}`,
          reportType: 'employee',
          parameters: { filters: { department, branch, status } },
          data: reportData,
          summary: { total: reportData.totalEmployees, active: reportData.activeEmployees },
          exportFormat,
          status: 'ready',
          generatedById: req.user?.userId || null,
          generatedAt: new Date(),
        },
      });
    }

    res.status(200).json({
      success: true,
      message: 'Employee report generated successfully',
      data: { report: withCompat(report), reportData },
    });
  } catch (error) {
    console.error('❌ Generate Employee Report Error:', error.message);
    res.status(500).json({
      success: false,
      error: 'Failed to generate employee report',
      details: error.message,
    });
  }
};

// Generate Attendance Report
const generateAttendanceReport = async (req, res) => {
  try {
    const { organization, department, startDate, endDate, exportFormat = 'pdf' } = req.query;

    const where = {};
    if (organization) where.organizationId = organization;
    if (department) where.departmentId = department;
    if (startDate || endDate) {
      where.date = {};
      if (startDate) where.date.gte = new Date(startDate);
      if (endDate) where.date.lte = new Date(endDate);
    }

    const attendanceRecords = await prisma.attendance.findMany({ where });

    const reportData = {
      totalRecords: attendanceRecords.length,
      present: attendanceRecords.filter((a) => a.status === 'present').length,
      absent: attendanceRecords.filter((a) => a.status === 'absent').length,
      late: attendanceRecords.filter((a) => a.status === 'late').length,
      halfDay: attendanceRecords.filter((a) => a.status === 'half_day').length,
      totalWorkingHours: attendanceRecords.reduce((sum, a) => sum + (a.workingHours || 0), 0),
      totalOvertimeHours: attendanceRecords.reduce((sum, a) => sum + (a.overtimeHours || 0), 0),
      attendanceRate: 0,
    };

    if (reportData.totalRecords > 0) {
      reportData.attendanceRate = Number(
        ((reportData.present / reportData.totalRecords) * 100).toFixed(2)
      );
    }

    const orgId = await resolveOrgId(req);
    let report = null;
    if (orgId) {
      report = await prisma.report.create({
        data: {
          organizationId: orgId,
          name: 'Attendance Report',
          reportCode: `ATT_REPORT_${Date.now()}`,
          reportType: 'attendance',
          parameters: { dateRange: { startDate, endDate }, filters: { department } },
          data: reportData,
          summary: { total: reportData.totalRecords, rate: reportData.attendanceRate },
          exportFormat,
          status: 'ready',
          generatedById: req.user?.userId || null,
          generatedAt: new Date(),
        },
      });
    }

    res.status(200).json({
      success: true,
      message: 'Attendance report generated successfully',
      data: { report: withCompat(report), reportData },
    });
  } catch (error) {
    console.error('❌ Generate Attendance Report Error:', error.message);
    res.status(500).json({
      success: false,
      error: 'Failed to generate attendance report',
      details: error.message,
    });
  }
};

// Generate Leave Report
const generateLeaveReport = async (req, res) => {
  try {
    const { organization, department, leaveType, startDate, endDate, exportFormat = 'pdf' } = req.query;

    const where = {};
    if (organization) where.organizationId = organization;
    if (department) where.departmentId = department;
    if (leaveType) where.leaveTypeId = leaveType;
    if (startDate || endDate) {
      where.startDate = {};
      if (startDate) where.startDate.gte = new Date(startDate);
      if (endDate) where.startDate.lte = new Date(endDate);
    }

    const leaveRecords = await prisma.leave.findMany({
      where,
      include: { leaveType: { select: { id: true, name: true } } },
    });

    const reportData = {
      totalRequests: leaveRecords.length,
      approved: leaveRecords.filter((l) => l.status === 'approved').length,
      pending: leaveRecords.filter((l) => l.status === 'pending').length,
      rejected: leaveRecords.filter((l) => l.status === 'rejected').length,
      cancelled: leaveRecords.filter((l) => l.status === 'cancelled').length,
      totalLeaveDays: leaveRecords.reduce((sum, l) => sum + (l.totalDays || 0), 0),
      byLeaveType: {},
      byStatus: {},
    };

    leaveRecords.forEach((leave) => {
      const typeKey = leave.leaveType?.name || leave.leaveTypeId || 'Unknown';
      reportData.byLeaveType[typeKey] = (reportData.byLeaveType[typeKey] || 0) + 1;
      reportData.byStatus[leave.status] = (reportData.byStatus[leave.status] || 0) + 1;
    });

    const orgId = await resolveOrgId(req);
    let report = null;
    if (orgId) {
      report = await prisma.report.create({
        data: {
          organizationId: orgId,
          name: 'Leave Report',
          reportCode: `LEAVE_REPORT_${Date.now()}`,
          reportType: 'leave',
          parameters: { dateRange: { startDate, endDate }, filters: { department, leaveType } },
          data: reportData,
          summary: { totalRequests: reportData.totalRequests, approved: reportData.approved },
          exportFormat,
          status: 'ready',
          generatedById: req.user?.userId || null,
          generatedAt: new Date(),
        },
      });
    }

    res.status(200).json({
      success: true,
      message: 'Leave report generated successfully',
      data: { report: withCompat(report), reportData },
    });
  } catch (error) {
    console.error('❌ Generate Leave Report Error:', error.message);
    res.status(500).json({
      success: false,
      error: 'Failed to generate leave report',
      details: error.message,
    });
  }
};

// Generate Payroll Report
const generatePayrollReport = async (req, res) => {
  try {
    const { organization, department, startDate, endDate, exportFormat = 'pdf' } = req.query;

    const where = {};
    if (organization) where.organizationId = organization;
    if (department) where.departmentId = department;

    let payrollRecords = await prisma.payroll.findMany({ where });
    if (startDate || endDate) {
      const start = startDate ? new Date(startDate) : null;
      const end = endDate ? new Date(endDate) : null;
      payrollRecords = payrollRecords.filter((p) => {
        const pStart = p.payPeriod?.startDate ? new Date(p.payPeriod.startDate) : null;
        if (!pStart) return true;
        if (start && pStart < start) return false;
        if (end && pStart > end) return false;
        return true;
      });
    }

    const reportData = {
      totalPayrolls: payrollRecords.length,
      totalGrossSalary: payrollRecords.reduce((sum, p) => sum + (p.earnings?.grossSalary || 0), 0),
      totalNetSalary: payrollRecords.reduce((sum, p) => sum + (p.netSalary || 0), 0),
      totalDeductions: payrollRecords.reduce(
        (sum, p) => sum + (p.deductions?.totalDeductions || 0),
        0
      ),
      byPaymentStatus: {},
      averageSalary: 0,
    };

    payrollRecords.forEach((payroll) => {
      reportData.byPaymentStatus[payroll.paymentStatus] =
        (reportData.byPaymentStatus[payroll.paymentStatus] || 0) + 1;
    });

    if (payrollRecords.length > 0) {
      reportData.averageSalary = reportData.totalNetSalary / payrollRecords.length;
    }

    const orgId = await resolveOrgId(req);
    let report = null;
    if (orgId) {
      report = await prisma.report.create({
        data: {
          organizationId: orgId,
          name: 'Payroll Report',
          reportCode: `PAYROLL_REPORT_${Date.now()}`,
          reportType: 'payroll',
          parameters: { dateRange: { startDate, endDate }, filters: { department } },
          data: reportData,
          summary: {
            totalPayrolls: reportData.totalPayrolls,
            totalNetSalary: reportData.totalNetSalary,
          },
          exportFormat,
          status: 'ready',
          generatedById: req.user?.userId || null,
          generatedAt: new Date(),
        },
      });
    }

    res.status(200).json({
      success: true,
      message: 'Payroll report generated successfully',
      data: { report: withCompat(report), reportData },
    });
  } catch (error) {
    console.error('❌ Generate Payroll Report Error:', error.message);
    res.status(500).json({
      success: false,
      error: 'Failed to generate payroll report',
      details: error.message,
    });
  }
};

// Generate Performance Report
const generatePerformanceReport = async (req, res) => {
  try {
    const { organization, department, startDate, endDate, exportFormat = 'pdf' } = req.query;

    const where = {};
    if (organization) where.organizationId = organization;
    if (department) {
      where.employee = { departmentId: department };
    }

    let reviews = await prisma.performanceReview.findMany({ where });
    if (startDate || endDate) {
      const start = startDate ? new Date(startDate) : null;
      const end = endDate ? new Date(endDate) : null;
      reviews = reviews.filter((r) => {
        const rStart = r.reviewPeriod?.startDate ? new Date(r.reviewPeriod.startDate) : null;
        if (!rStart) return true;
        if (start && rStart < start) return false;
        if (end && rStart > end) return false;
        return true;
      });
    }

    const reportData = {
      totalReviews: reviews.length,
      averageRating: 0,
      byRating: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 },
      byStatus: {},
      overallPerformance: {},
    };

    reviews.forEach((review) => {
      if (review.overallRating) {
        reportData.byRating[review.overallRating] =
          (reportData.byRating[review.overallRating] || 0) + 1;
      }
      reportData.byStatus[review.status] = (reportData.byStatus[review.status] || 0) + 1;
    });

    if (reviews.length > 0) {
      const totalRating = reviews.reduce((sum, r) => sum + (r.overallRating || 0), 0);
      reportData.averageRating = totalRating / reviews.length;
    }

    const orgId = await resolveOrgId(req);
    let report = null;
    if (orgId) {
      report = await prisma.report.create({
        data: {
          organizationId: orgId,
          name: 'Performance Report',
          reportCode: `PERF_REPORT_${Date.now()}`,
          reportType: 'performance',
          parameters: { dateRange: { startDate, endDate }, filters: { department } },
          data: reportData,
          summary: {
            totalReviews: reportData.totalReviews,
            averageRating: reportData.averageRating,
          },
          exportFormat,
          status: 'ready',
          generatedById: req.user?.userId || null,
          generatedAt: new Date(),
        },
      });
    }

    res.status(200).json({
      success: true,
      message: 'Performance report generated successfully',
      data: { report: withCompat(report), reportData },
    });
  } catch (error) {
    console.error('❌ Generate Performance Report Error:', error.message);
    res.status(500).json({
      success: false,
      error: 'Failed to generate performance report',
      details: error.message,
    });
  }
};

// Get Dashboard Statistics
const getDashboardStatistics = async (req, res) => {
  try {
    const organization = req.query.organization || getTenantOrg(req);
    const where = organization ? { organizationId: organization } : {};

    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);
    const endOfToday = new Date();
    endOfToday.setHours(23, 59, 59, 999);

    const [
      organizationsCount,
      branchesCount,
      departmentsCount,
      totalEmployees,
      activeEmployees,
      attendanceToday,
      leavePending,
      payrollThisMonth,
    ] = await Promise.all([
      prisma.organization.count(),
      prisma.branch.count({ where }),
      prisma.department.count({ where }),
      prisma.employee.count({ where }),
      prisma.employee.count({ where: { ...where, status: 'active' } }),
      prisma.attendance.count({
        where: { ...where, date: { gte: startOfToday, lte: endOfToday } },
      }),
      prisma.leave.count({ where: { ...where, status: 'pending' } }),
      prisma.payroll.count({ where }),
    ]);

    // Chart 1: Employees by Department
    let employeeByDepartmentData = [];
    try {
      const grouped = await prisma.employee.groupBy({
        by: ['departmentId'],
        where,
        _count: { _all: true },
      });
      const deptIds = grouped.map((g) => g.departmentId).filter(Boolean);
      const depts = deptIds.length
        ? await prisma.department.findMany({
            where: { id: { in: deptIds } },
            select: { id: true, name: true },
          })
        : [];
      const deptMap = Object.fromEntries(depts.map((d) => [d.id, d.name]));
      employeeByDepartmentData = grouped
        .map((g) => ({
          name: g.departmentId ? deptMap[g.departmentId] || 'General' : 'General',
          count: g._count._all,
        }))
        .sort((a, b) => b.count - a.count)
        .slice(0, 6);
    } catch (e) {
      console.warn('Chart 1 empByDept warning:', e.message);
    }

    // Chart 2: Attendance Trend (Last 7 Days)
    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const attendanceTrendMap = {};
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const dayName = days[d.getDay()];
      const dateKey = d.toISOString().split('T')[0];
      attendanceTrendMap[dateKey] = { day: dayName, date: dateKey, present: 0, absent: 0, late: 0 };
    }

    try {
      const sevenDaysAgo = new Date();
      sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 6);
      sevenDaysAgo.setHours(0, 0, 0, 0);

      const attendanceRecords = await prisma.attendance.findMany({
        where: {
          ...where,
          date: { gte: sevenDaysAgo, lte: endOfToday },
        },
        select: { date: true, status: true },
      });

      attendanceRecords.forEach((att) => {
        if (att.date) {
          const dateKey = new Date(att.date).toISOString().split('T')[0];
          if (attendanceTrendMap[dateKey]) {
            const status = (att.status || '').toLowerCase();
            if (status === 'present' || status === 'half_day') attendanceTrendMap[dateKey].present++;
            else if (status === 'late') attendanceTrendMap[dateKey].late++;
            else if (status === 'absent') attendanceTrendMap[dateKey].absent++;
            else attendanceTrendMap[dateKey].present++;
          }
        }
      });
    } catch (e) {
      console.warn('Chart 2 attendance warning:', e.message);
    }

    const attendanceTrendData = Object.values(attendanceTrendMap);

    // Chart 3: Leave Distribution by Leave Type
    let leaveDistributionData = [];
    try {
      const groupedLeaves = await prisma.leave.groupBy({
        by: ['leaveTypeId'],
        where,
        _count: { _all: true },
      });
      const typeIds = groupedLeaves.map((g) => g.leaveTypeId).filter(Boolean);
      const types = typeIds.length
        ? await prisma.leaveType.findMany({
            where: { id: { in: typeIds } },
            select: { id: true, name: true },
          })
        : [];
      const typeMap = Object.fromEntries(types.map((t) => [t.id, t.name]));
      leaveDistributionData = groupedLeaves.map((g) => ({
        name: g.leaveTypeId ? typeMap[g.leaveTypeId] || 'General Leave' : 'General Leave',
        value: g._count._all,
      }));
    } catch (e) {
      console.warn('Chart 3 leave warning:', e.message);
    }

    // Recent Activities from AuditLog
    let recentActivities = [];
    try {
      const logs = await prisma.auditLog.findMany({
        where: organization ? { organizationId: organization } : {},
        orderBy: { createdAt: 'desc' },
        take: 6,
        select: {
          id: true,
          action: true,
          module: true,
          operation: true,
          entityName: true,
          createdAt: true,
          userName: true,
          entityType: true,
        },
      });
      recentActivities = logs.map((l) => ({
        ...withCompat(l),
        message: `${l.action || ''} ${l.entityType || ''} ${l.entityName || ''}`.trim() || l.operation || 'Activity',
        timestamp: l.createdAt,
        status: 'success',
        severity: 'info',
      }));
    } catch (e) {
      console.warn('AuditLog warning:', e.message);
    }

    const stats = {
      organizations: organizationsCount,
      branches: branchesCount,
      departments: departmentsCount,
      employees: totalEmployees,
      activeEmployees: totalEmployees > 0 ? activeEmployees : 0,
      attendanceToday,
      leavePending,
      payrollThisMonth,
    };

    res.status(200).json({
      success: true,
      data: {
        stats,
        charts: {
          employeeByDepartment: employeeByDepartmentData,
          attendanceTrend: attendanceTrendData,
          leaveDistribution: leaveDistributionData,
        },
        recentActivities,
      },
    });
  } catch (error) {
    console.error('❌ Get Dashboard Statistics Error:', error.message);
    res.status(500).json({
      success: false,
      error: 'Failed to get dashboard statistics',
      details: error.message,
    });
  }
};

// Get Reports
const getReports = async (req, res) => {
  try {
    const { organization, reportType, status, page = 1, limit = 10 } = req.query;
    const pageNum = parseInt(page) || 1;
    const limitNum = parseInt(limit) || 10;

    const where = {};
    if (organization) where.organizationId = organization;
    if (reportType) where.reportType = reportType;
    if (status) where.status = status;

    const [reports, total] = await Promise.all([
      prisma.report.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        take: limitNum,
        skip: (pageNum - 1) * limitNum,
      }),
      prisma.report.count({ where }),
    ]);

    res.status(200).json({
      success: true,
      data: {
        reports: withCompat(reports),
        pagination: {
          page: pageNum,
          limit: limitNum,
          total,
          pages: Math.ceil(total / limitNum),
        },
      },
    });
  } catch (error) {
    console.error('❌ Get Reports Error:', error.message);
    res.status(500).json({
      success: false,
      error: 'Failed to get reports',
      details: error.message,
    });
  }
};

// Export Report
const exportReport = async (req, res) => {
  try {
    const report = await prisma.report.findUnique({ where: { id: req.params.id } });
    if (!report) {
      return res.status(404).json({
        success: false,
        error: 'Report not found',
      });
    }

    const exportData = {
      reportId: report.id,
      reportName: report.name,
      format: report.exportFormat,
      data: report.data,
      summary: report.summary,
      exportedAt: new Date(),
    };

    res.status(200).json({
      success: true,
      message: 'Report exported successfully',
      data: { exportData },
    });
  } catch (error) {
    console.error('❌ Export Report Error:', error.message);
    res.status(500).json({
      success: false,
      error: 'Failed to export report',
      details: error.message,
    });
  }
};

module.exports = {
  generateEmployeeReport,
  generateAttendanceReport,
  generateLeaveReport,
  generatePayrollReport,
  generatePerformanceReport,
  getDashboardStatistics,
  getReports,
  exportReport,
};
