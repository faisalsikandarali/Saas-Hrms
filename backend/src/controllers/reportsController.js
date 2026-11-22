const Report = require('../models/Report');
const ReportSchedule = require('../models/ReportSchedule');
const DashboardConfig = require('../models/DashboardConfig');
const Employee = require('../models/Employee');
const Attendance = require('../models/Attendance');
const Leave = require('../models/Leave');
const Payroll = require('../models/Payroll');
const PerformanceReview = require('../models/PerformanceReview');
const Organization = require('../models/Organization');
const Branch = require('../models/Branch');
const Department = require('../models/Department');
const AuditLog = require('../models/AuditLog');

// ============ Report Generation ============

// Generate Employee Report
const generateEmployeeReport = async (req, res) => {
  try {
    const { organization, department, branch, startDate, endDate, exportFormat = 'pdf' } = req.query;
    
    const query = {};
    if (organization) query.organization = organization;
    if (department) query.department = department;
    if (branch) query.branch = branch;
    if (startDate) query.createdAt = { $gte: new Date(startDate) };
    if (endDate) query.createdAt = { ...query.createdAt, $lte: new Date(endDate) };

    const employees = await Employee.find(query);
    
    const reportData = {
      totalEmployees: employees.length,
      activeEmployees: employees.filter(e => e.employmentStatus === 'active').length,
      inactiveEmployees: employees.filter(e => e.employmentStatus === 'inactive').length,
      byDepartment: {},
      byBranch: {},
      byEmploymentType: {},
      byDesignation: {}
    };

    employees.forEach(emp => {
      // Department breakdown
      if (emp.department) {
        reportData.byDepartment[emp.department] = (reportData.byDepartment[emp.department] || 0) + 1;
      }
      // Branch breakdown
      if (emp.branch) {
        reportData.byBranch[emp.branch] = (reportData.byBranch[emp.branch] || 0) + 1;
      }
      // Employment type breakdown
      reportData.byEmploymentType[emp.employmentType] = (reportData.byEmploymentType[emp.employmentType] || 0) + 1;
      // Designation breakdown
      if (emp.designation) {
        reportData.byDesignation[emp.designation] = (reportData.byDesignation[emp.designation] || 0) + 1;
      }
    });

    const report = new Report({
      organization,
      name: 'Employee Report',
      reportCode: 'EMP_REPORT',
      reportType: 'employee',
      parameters: { dateRange: { startDate, endDate }, filters: { department, branch } },
      data: reportData,
      summary: { total: reportData.totalEmployees, active: reportData.activeEmployees },
      exportFormat,
      status: 'ready',
      generatedBy: req.user.userId,
      generatedAt: new Date()
    });

    await report.save();

    res.status(200).json({
      success: true,
      message: 'Employee report generated successfully',
      data: { report, reportData }
    });
  } catch (error) {
    console.error('❌ Generate Employee Report Error:', error.message);
    res.status(500).json({
      success: false,
      error: 'Failed to generate employee report',
      details: error.message
    });
  }
};

// Generate Attendance Report
const generateAttendanceReport = async (req, res) => {
  try {
    const { organization, department, startDate, endDate, exportFormat = 'pdf' } = req.query;
    
    const query = {};
    if (organization) query.organization = organization;
    if (department) query.department = department;
    if (startDate) query.date = { $gte: new Date(startDate) };
    if (endDate) query.date = { ...query.date, $lte: new Date(endDate) };

    const attendanceRecords = await Attendance.find(query);
    
    const reportData = {
      totalRecords: attendanceRecords.length,
      present: attendanceRecords.filter(a => a.status === 'present').length,
      absent: attendanceRecords.filter(a => a.status === 'absent').length,
      late: attendanceRecords.filter(a => a.status === 'late').length,
      halfDay: attendanceRecords.filter(a => a.status === 'half_day').length,
      onLeave: attendanceRecords.filter(a => a.status === 'on_leave').length,
      averageWorkingHours: 0,
      totalOvertimeHours: 0,
      attendanceRate: 0
    };

    if (attendanceRecords.length > 0) {
      const totalHours = attendanceRecords.reduce((sum, a) => sum + (a.workingHours || 0), 0);
      reportData.averageWorkingHours = totalHours / attendanceRecords.length;
      reportData.totalOvertimeHours = attendanceRecords.reduce((sum, a) => sum + (a.overtimeHours || 0), 0);
      reportData.attendanceRate = (reportData.present / attendanceRecords.length) * 100;
    }

    const report = new Report({
      organization,
      name: 'Attendance Report',
      reportCode: 'ATT_REPORT',
      reportType: 'attendance',
      parameters: { dateRange: { startDate, endDate }, filters: { department } },
      data: reportData,
      summary: { attendanceRate: reportData.attendanceRate },
      exportFormat,
      status: 'ready',
      generatedBy: req.user.userId,
      generatedAt: new Date()
    });

    await report.save();

    res.status(200).json({
      success: true,
      message: 'Attendance report generated successfully',
      data: { report, reportData }
    });
  } catch (error) {
    console.error('❌ Generate Attendance Report Error:', error.message);
    res.status(500).json({
      success: false,
      error: 'Failed to generate attendance report',
      details: error.message
    });
  }
};

// Generate Leave Report
const generateLeaveReport = async (req, res) => {
  try {
    const { organization, department, leaveType, startDate, endDate, exportFormat = 'pdf' } = req.query;
    
    const query = {};
    if (organization) query.organization = organization;
    if (department) query.department = department;
    if (leaveType) query.leaveType = leaveType;
    if (startDate) query.startDate = { $gte: new Date(startDate) };
    if (endDate) query.startDate = { ...query.startDate, $lte: new Date(endDate) };

    const leaveRecords = await Leave.find(query);
    
    const reportData = {
      totalRequests: leaveRecords.length,
      approved: leaveRecords.filter(l => l.status === 'approved').length,
      pending: leaveRecords.filter(l => l.status === 'pending').length,
      rejected: leaveRecords.filter(l => l.status === 'rejected').length,
      cancelled: leaveRecords.filter(l => l.status === 'cancelled').length,
      totalLeaveDays: leaveRecords.reduce((sum, l) => sum + (l.totalDays || 0), 0),
      byLeaveType: {},
      byStatus: {}
    };

    leaveRecords.forEach(leave => {
      reportData.byLeaveType[leave.leaveType] = (reportData.byLeaveType[leave.leaveType] || 0) + 1;
      reportData.byStatus[leave.status] = (reportData.byStatus[leave.status] || 0) + 1;
    });

    const report = new Report({
      organization,
      name: 'Leave Report',
      reportCode: 'LEAVE_REPORT',
      reportType: 'leave',
      parameters: { dateRange: { startDate, endDate }, filters: { department, leaveType } },
      data: reportData,
      summary: { totalRequests: reportData.totalRequests, approved: reportData.approved },
      exportFormat,
      status: 'ready',
      generatedBy: req.user.userId,
      generatedAt: new Date()
    });

    await report.save();

    res.status(200).json({
      success: true,
      message: 'Leave report generated successfully',
      data: { report, reportData }
    });
  } catch (error) {
    console.error('❌ Generate Leave Report Error:', error.message);
    res.status(500).json({
      success: false,
      error: 'Failed to generate leave report',
      details: error.message
    });
  }
};

// Generate Payroll Report
const generatePayrollReport = async (req, res) => {
  try {
    const { organization, department, startDate, endDate, exportFormat = 'pdf' } = req.query;
    
    const query = {};
    if (organization) query.organization = organization;
    if (department) query.department = department;
    if (startDate) query['payPeriod.startDate'] = { $gte: new Date(startDate) };
    if (endDate) query['payPeriod.startDate'] = { ...query['payPeriod.startDate'], $lte: new Date(endDate) };

    const payrollRecords = await Payroll.find(query);
    
    const reportData = {
      totalPayrolls: payrollRecords.length,
      totalGrossSalary: payrollRecords.reduce((sum, p) => sum + (p.earnings?.grossSalary || 0), 0),
      totalNetSalary: payrollRecords.reduce((sum, p) => sum + (p.netSalary || 0), 0),
      totalDeductions: payrollRecords.reduce((sum, p) => sum + (p.deductions?.totalDeductions || 0), 0),
      byPaymentStatus: {},
      averageSalary: 0
    };

    payrollRecords.forEach(payroll => {
      reportData.byPaymentStatus[payroll.paymentStatus] = (reportData.byPaymentStatus[payroll.paymentStatus] || 0) + 1;
    });

    if (payrollRecords.length > 0) {
      reportData.averageSalary = reportData.totalNetSalary / payrollRecords.length;
    }

    const report = new Report({
      organization,
      name: 'Payroll Report',
      reportCode: 'PAYROLL_REPORT',
      reportType: 'payroll',
      parameters: { dateRange: { startDate, endDate }, filters: { department } },
      data: reportData,
      summary: { totalPayrolls: reportData.totalPayrolls, totalNetSalary: reportData.totalNetSalary },
      exportFormat,
      status: 'ready',
      generatedBy: req.user.userId,
      generatedAt: new Date()
    });

    await report.save();

    res.status(200).json({
      success: true,
      message: 'Payroll report generated successfully',
      data: { report, reportData }
    });
  } catch (error) {
    console.error('❌ Generate Payroll Report Error:', error.message);
    res.status(500).json({
      success: false,
      error: 'Failed to generate payroll report',
      details: error.message
    });
  }
};

// Generate Performance Report
const generatePerformanceReport = async (req, res) => {
  try {
    const { organization, department, startDate, endDate, exportFormat = 'pdf' } = req.query;
    
    const query = {};
    if (organization) query.organization = organization;
    if (department) query.department = department;
    if (startDate) query['reviewPeriod.startDate'] = { $gte: new Date(startDate) };
    if (endDate) query['reviewPeriod.startDate'] = { ...query['reviewPeriod.startDate'], $lte: new Date(endDate) };

    const reviews = await PerformanceReview.find(query);
    
    const reportData = {
      totalReviews: reviews.length,
      averageRating: 0,
      byRating: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 },
      byStatus: {},
      overallPerformance: {}
    };

    reviews.forEach(review => {
      if (review.overallRating) {
        reportData.byRating[review.overallRating] = (reportData.byRating[review.overallRating] || 0) + 1;
      }
      reportData.byStatus[review.status] = (reportData.byStatus[review.status] || 0) + 1;
    });

    if (reviews.length > 0) {
      const totalRating = reviews.reduce((sum, r) => sum + (r.overallRating || 0), 0);
      reportData.averageRating = totalRating / reviews.length;
    }

    const report = new Report({
      organization,
      name: 'Performance Report',
      reportCode: 'PERF_REPORT',
      reportType: 'performance',
      parameters: { dateRange: { startDate, endDate }, filters: { department } },
      data: reportData,
      summary: { totalReviews: reportData.totalReviews, averageRating: reportData.averageRating },
      exportFormat,
      status: 'ready',
      generatedBy: req.user.userId,
      generatedAt: new Date()
    });

    await report.save();

    res.status(200).json({
      success: true,
      message: 'Performance report generated successfully',
      data: { report, reportData }
    });
  } catch (error) {
    console.error('❌ Generate Performance Report Error:', error.message);
    res.status(500).json({
      success: false,
      error: 'Failed to generate performance report',
      details: error.message
    });
  }
};

// Generate Training Report
const generateTrainingReport = async (req, res) => {
  try {
    const { organization, department, startDate, endDate, exportFormat = 'pdf' } = req.query;
    
    const query = {};
    if (organization) query.organization = organization;
    if (department) query.department = department;
    if (startDate) query.startDate = { $gte: new Date(startDate) };
    if (endDate) query.startDate = { ...query.startDate, $lte: new Date(endDate) };

    const enrollments = await Enrollment.find(query);
    
    const reportData = {
      totalEnrollments: enrollments.length,
      completed: enrollments.filter(e => e.status === 'completed').length,
      inProgress: enrollments.filter(e => e.status === 'in_progress').length,
      averageCompletion: 0,
      byTrainingType: {},
      certificationsIssued: enrollments.filter(e => e.certificationIssued).length
    };

    enrollments.forEach(enrollment => {
      reportData.averageCompletion += enrollment.completionPercentage || 0;
    });

    if (enrollments.length > 0) {
      reportData.averageCompletion = reportData.averageCompletion / enrollments.length;
    }

    const report = new Report({
      organization,
      name: 'Training Report',
      reportCode: 'TRAINING_REPORT',
      reportType: 'training',
      parameters: { dateRange: { startDate, endDate }, filters: { department } },
      data: reportData,
      summary: { totalEnrollments: reportData.totalEnrollments, completed: reportData.completed },
      exportFormat,
      status: 'ready',
      generatedBy: req.user.userId,
      generatedAt: new Date()
    });

    await report.save();

    res.status(200).json({
      success: true,
      message: 'Training report generated successfully',
      data: { report, reportData }
    });
  } catch (error) {
    console.error('❌ Generate Training Report Error:', error.message);
    res.status(500).json({
      success: false,
      error: 'Failed to generate training report',
      details: error.message
    });
  }
};

// Generate Recruitment Report
const generateRecruitmentReport = async (req, res) => {
  try {
    const { organization, department, startDate, endDate, exportFormat = 'pdf' } = req.query;
    
    const query = {};
    if (organization) query.organization = organization;
    if (department) query.department = department;
    if (startDate) query.applicationDate = { $gte: new Date(startDate) };
    if (endDate) query.applicationDate = { ...query.applicationDate, $lte: new Date(endDate) };

    const applications = await Application.find(query);
    
    const reportData = {
      totalApplications: applications.length,
      shortlisted: applications.filter(a => a.status === 'shortlisted').length,
      interviewed: applications.filter(a => a.status === 'interview').length,
      selected: applications.filter(a => a.status === 'selected').length,
      hired: applications.filter(a => a.status === 'hired').length,
      rejected: applications.filter(a => a.status === 'rejected').length,
      byStatus: {},
      timeToHire: 0,
      hireRate: 0
    };

    applications.forEach(app => {
      reportData.byStatus[app.status] = (reportData.byStatus[app.status] || 0) + 1;
    });

    if (applications.length > 0) {
      reportData.hireRate = (reportData.hired / applications.length) * 100;
    }

    const report = new Report({
      organization,
      name: 'Recruitment Report',
      reportCode: 'RECRUITMENT_REPORT',
      reportType: 'recruitment',
      parameters: { dateRange: { startDate, endDate }, filters: { department } },
      data: reportData,
      summary: { totalApplications: reportData.totalApplications, hired: reportData.hired },
      exportFormat,
      status: 'ready',
      generatedBy: req.user.userId,
      generatedAt: new Date()
    });

    await report.save();

    res.status(200).json({
      success: true,
      message: 'Recruitment report generated successfully',
      data: { report, reportData }
    });
  } catch (error) {
    console.error('❌ Generate Recruitment Report Error:', error.message);
    res.status(500).json({
      success: false,
      error: 'Failed to generate recruitment report',
      details: error.message
    });
  }
};

// Generate Dashboard Statistics
const getDashboardStatistics = async (req, res) => {
  try {
    const { organization, department } = req.query;
    
    const query = {};
    if (organization) query.organization = organization;
    if (department) query.department = department;

    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);
    const endOfToday = new Date();
    endOfToday.setHours(23, 59, 59, 999);

    const startOfMonth = new Date(new Date().getFullYear(), new Date().getMonth(), 1);

    // Main counts
    const [
      organizationsCount,
      branchesCount,
      departmentsCount,
      totalEmployees,
      activeEmployees,
      attendanceToday,
      leavePending,
      payrollThisMonth
    ] = await Promise.all([
      Organization.countDocuments(organization ? { _id: organization } : {}).catch(() => 0),
      Branch.countDocuments(organization ? { organization } : {}).catch(() => 0),
      Department.countDocuments(organization ? { organization } : {}).catch(() => 0),
      Employee.countDocuments(query).catch(() => 0),
      Employee.countDocuments({ ...query, employmentStatus: 'active' }).catch(() => 0),
      Attendance.countDocuments({ ...query, date: { $gte: startOfToday, $lte: endOfToday } }).catch(() => 0),
      Leave.countDocuments({ ...query, status: 'pending' }).catch(() => 0),
      Payroll.countDocuments({ ...query, 'payPeriod.startDate': { $gte: startOfMonth } }).catch(() => 0)
    ]);

    // Real Chart 1: Employees by Department
    let employeeByDepartmentData = [];
    try {
      const employeesByDept = await Employee.aggregate([
        { $match: query },
        { $group: { _id: '$department', count: { $sum: 1 } } },
        { $lookup: { from: 'departments', localField: '_id', foreignField: '_id', as: 'deptInfo' } },
        { $unwind: { path: '$deptInfo', preserveNullAndEmptyArrays: true } },
        { $project: { name: { $ifNull: ['$deptInfo.name', 'Unassigned'] }, employees: '$count' } },
        { $sort: { employees: -1 } },
        { $limit: 8 }
      ]);
      employeeByDepartmentData = employeesByDept;
    } catch (e) {
      console.warn('Chart 1 aggregate warning:', e.message);
    }

    // Real Chart 2: Weekly Attendance Trend (last 7 days)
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

      const attendanceRecords = await Attendance.find({
        ...query,
        date: { $gte: sevenDaysAgo, $lte: endOfToday }
      }).select('date status');

      attendanceRecords.forEach(att => {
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

    // Real Chart 3: Leave Distribution by Leave Type
    let leaveDistributionData = [];
    try {
      const leavesByType = await Leave.aggregate([
        { $match: query },
        { $group: { _id: '$leaveType', count: { $sum: 1 } } },
        { $lookup: { from: 'leavetypes', localField: '_id', foreignField: '_id', as: 'typeInfo' } },
        { $unwind: { path: '$typeInfo', preserveNullAndEmptyArrays: true } },
        { $project: { name: { $ifNull: ['$typeInfo.name', 'General Leave'] }, value: '$count' } }
      ]);
      leaveDistributionData = leavesByType;
    } catch (e) {
      console.warn('Chart 3 leave warning:', e.message);
    }

    // Real Recent Activities from AuditLog
    let recentActivities = [];
    try {
      recentActivities = await AuditLog.find(organization ? { organization } : {})
        .sort({ timestamp: -1 })
        .limit(6)
        .select('action module message timestamp status userName severity entityType');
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
      payrollThisMonth
    };

    res.status(200).json({
      success: true,
      data: {
        stats,
        charts: {
          employeeByDepartment: employeeByDepartmentData,
          attendanceTrend: attendanceTrendData,
          leaveDistribution: leaveDistributionData
        },
        recentActivities
      }
    });
  } catch (error) {
    console.error('❌ Get Dashboard Statistics Error:', error.message);
    res.status(500).json({
      success: false,
      error: 'Failed to get dashboard statistics',
      details: error.message
    });
  }
};

// Get Reports
const getReports = async (req, res) => {
  try {
    const { organization, reportType, status, page = 1, limit = 10 } = req.query;
    
    const query = {};
    if (organization) query.organization = organization;
    if (reportType) query.reportType = reportType;
    if (status) query.status = status;

    const reports = await Report.find(query)
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Report.countDocuments(query);

    res.status(200).json({
      success: true,
      data: {
        reports,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / limit)
        }
      }
    });
  } catch (error) {
    console.error('❌ Get Reports Error:', error.message);
    res.status(500).json({
      success: false,
      error: 'Failed to get reports',
      details: error.message
    });
  }
};

// Export Report
const exportReport = async (req, res) => {
  try {
    const report = await Report.findById(req.params.id);
    if (!report) {
      return res.status(404).json({
        success: false,
        error: 'Report not found'
      });
    }

    // Generate export based on format
    // This is a placeholder - actual export implementation would use libraries like pdfkit, exceljs, etc.
    const exportData = {
      reportId: report._id,
      reportName: report.name,
      format: report.exportFormat,
      data: report.data,
      summary: report.summary,
      exportedAt: new Date()
    };

    res.status(200).json({
      success: true,
      message: 'Report exported successfully',
      data: { exportData }
    });
  } catch (error) {
    console.error('❌ Export Report Error:', error.message);
    res.status(500).json({
      success: false,
      error: 'Failed to export report',
      details: error.message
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
  exportReport
};