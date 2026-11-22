const SalaryStructure = require('../models/SalaryStructure');
const Payroll = require('../models/Payroll');
const Payslip = require('../models/Payslip');
const Attendance = require('../models/Attendance');
const Leave = require('../models/Leave');
const Employee = require('../models/Employee');
const Organization = require('../models/Organization');
const NotificationService = require('../services/notificationService');

// ============ Salary Structure Management ============

// Create Salary Structure
const createSalaryStructure = async (req, res) => {
  try {
    const salaryStructureData = {
      ...req.body,
      createdBy: req.user.userId
    };

    const salaryStructure = new SalaryStructure(salaryStructureData);
    await salaryStructure.save();

    await salaryStructure.populate('employee', 'firstName lastName fullName email employeeId profilePhoto');
    await salaryStructure.populate('organization', 'name');

    res.status(201).json({
      success: true,
      message: 'Salary structure created successfully',
      data: { salaryStructure }
    });
  } catch (error) {
    console.error('❌ Create Salary Structure Error:', error.message);
    res.status(500).json({
      success: false,
      error: 'Failed to create salary structure',
      details: error.message
    });
  }
};

// Get Salary Structure
const getSalaryStructure = async (req, res) => {
  try {
    const { employeeId, organization, status } = req.query;
    
    const query = {};
    if (employeeId) query.employee = employeeId;
    if (organization) query.organization = organization;
    if (status) query.status = status;

    const salaryStructures = await SalaryStructure.find(query)
      .populate('employee', 'firstName lastName fullName email employeeId profilePhoto')
      .populate('organization', 'name')
      .sort({ effectiveDate: -1 });

    res.status(200).json({
      success: true,
      data: { salaryStructures }
    });
  } catch (error) {
    console.error('❌ Get Salary Structure Error:', error.message);
    res.status(500).json({
      success: false,
      error: 'Failed to get salary structure',
      details: error.message
    });
  }
};

// Update Salary Structure
const updateSalaryStructure = async (req, res) => {
  try {
    const salaryStructure = await SalaryStructure.findById(req.params.id);
    if (!salaryStructure) {
      return res.status(404).json({
        success: false,
        error: 'Salary structure not found'
      });
    }

    // Add to history before updating
    salaryStructure.history.push({
      effectiveDate: salaryStructure.effectiveDate,
      basicSalary: salaryStructure.basicSalary,
      allowances: salaryStructure.allowances,
      deductions: salaryStructure.deductions,
      reason: req.body.reason || 'Salary structure update',
      updatedBy: req.user.userId
    });

    // Update fields
    Object.keys(req.body).forEach(key => {
      if (key !== 'reason' && key !== 'history') {
        salaryStructure[key] = req.body[key];
      }
    });

    salaryStructure.updatedBy = req.user.userId;
    await salaryStructure.save();

    await salaryStructure.populate('employee', 'firstName lastName fullName email employeeId profilePhoto');
    await salaryStructure.populate('organization', 'name');

    res.status(200).json({
      success: true,
      message: 'Salary structure updated successfully',
      data: { salaryStructure }
    });
  } catch (error) {
    console.error('❌ Update Salary Structure Error:', error.message);
    res.status(500).json({
      success: false,
      error: 'Failed to update salary structure',
      details: error.message
    });
  }
};

// ============ Payroll Processing ============

// Process Payroll for Employee
const processPayroll = async (req, res) => {
  try {
    const { employeeId, salaryStructureId, startDate, endDate } = req.body;

    // Get employee
    const employee = await Employee.findById(employeeId);
    if (!employee) {
      return res.status(404).json({
        success: false,
        error: 'Employee not found'
      });
    }

    // Get salary structure
    const salaryStructure = await SalaryStructure.findById(salaryStructureId);
    if (!salaryStructure) {
      return res.status(404).json({
        success: false,
        error: 'Salary structure not found'
      });
    }

    // Get attendance data for the period
    const attendanceRecords = await Attendance.find({
      employee: employeeId,
      date: { $gte: new Date(startDate), $lte: new Date(endDate) }
    });

    // Calculate attendance summary
    const attendanceData = {
      totalDays: attendanceRecords.length,
      presentDays: attendanceRecords.filter(a => a.status === 'present').length,
      absentDays: attendanceRecords.filter(a => a.status === 'absent').length,
      lateDays: attendanceRecords.filter(a => a.status === 'late').length,
      halfDays: attendanceRecords.filter(a => a.status === 'half_day').length,
      workingHours: attendanceRecords.reduce((sum, a) => sum + (a.workingHours.net || 0), 0),
      overtimeHours: attendanceRecords.reduce((sum, a) => sum + (a.overtime.totalMinutes || 0) / 60, 0),
      regularOvertimeHours: attendanceRecords.reduce((sum, a) => sum + (a.overtime.regular.minutes || 0) / 60, 0),
      doubleOvertimeHours: attendanceRecords.reduce((sum, a) => sum + (a.overtime.double.minutes || 0) / 60, 0)
    };

    // Get leave data for the period
    const leaveRecords = await Leave.find({
      employee: employeeId,
      status: 'approved',
      startDate: { $lte: new Date(endDate) },
      endDate: { $gte: new Date(startDate) }
    }).populate('leaveType');

    const leaveData = {
      paidLeaveDays: leaveRecords.filter(l => l.leaveType.isPaid).reduce((sum, l) => sum + l.totalDays, 0),
      unpaidLeaveDays: leaveRecords.filter(l => !l.leaveType.isPaid).reduce((sum, l) => sum + l.totalDays, 0),
      totalLeaveDays: leaveRecords.reduce((sum, l) => sum + l.totalDays, 0)
    };

    // Calculate earnings
    const basicSalary = salaryStructure.basicSalary;
    const totalAllowances = salaryStructure.allowances.reduce((sum, a) => sum + a.amount, 0);
    
    // Calculate overtime pay
    const regularOvertimePay = attendanceData.regularOvertimeHours * salaryStructure.overtime.hourlyRate * salaryStructure.overtime.regularRate;
    const doubleOvertimePay = attendanceData.doubleOvertimeHours * salaryStructure.overtime.hourlyRate * salaryStructure.overtime.doubleRate;
    const totalOvertimePay = regularOvertimePay + doubleOvertimePay;

    // Calculate bonus (if applicable)
    const totalBonus = salaryStructure.bonus.enabled ? 
      salaryStructure.bonus.types.reduce((sum, b) => sum + (b.amount || 0), 0) : 0;

    const grossSalary = basicSalary + totalAllowances + totalOvertimePay + totalBonus;

    // Calculate tax
    let taxAmount = 0;
    if (salaryStructure.tax.enabled) {
      if (salaryStructure.tax.taxBracket === 'flat') {
        taxAmount = grossSalary * (salaryStructure.tax.taxRate / 100);
      } else if (salaryStructure.tax.taxBracket === 'progressive') {
        // Progressive tax calculation
        const taxableAmount = grossSalary - salaryStructure.tax.exemptions.reduce((sum, e) => sum + e.amount, 0);
        for (const slab of salaryStructure.tax.taxSlabs) {
          if (taxableAmount > slab.min) {
            const slabMax = slab.max || taxableAmount;
            const slabAmount = Math.min(taxableAmount, slabMax) - slab.min;
            taxAmount += slabAmount * (slab.rate / 100);
          }
        }
      }
    }

    // Calculate unpaid leave deduction
    let unpaidLeaveDeduction = 0;
    if (salaryStructure.unpaidLeaveDeduction.enabled) {
      unpaidLeaveDeduction = leaveData.unpaidLeaveDays * salaryStructure.unpaidLeaveDeduction.dailyRate;
    }

    // Calculate other deductions
    const totalLoan = salaryStructure.deductions
      .filter(d => d.category === 'loan')
      .reduce((sum, d) => sum + d.amount, 0);
    
    const insurance = salaryStructure.deductions
      .filter(d => d.category === 'insurance')
      .reduce((sum, d) => sum + d.amount, 0);
    
    const providentFund = salaryStructure.deductions
      .filter(d => d.category === 'provident_fund')
      .reduce((sum, d) => sum + d.amount, 0);
    
    const totalOtherDeductions = salaryStructure.deductions
      .filter(d => d.category === 'other')
      .reduce((sum, d) => sum + d.amount, 0);

    const totalDeductions = taxAmount + unpaidLeaveDeduction + totalLoan + insurance + providentFund + totalOtherDeductions;

    const netSalary = grossSalary - totalDeductions;

    // Create payroll record
    const payroll = new Payroll({
      employee: employeeId,
      organization: employee.organization,
      salaryStructure: salaryStructureId,
      payPeriod: {
        startDate: new Date(startDate),
        endDate: new Date(endDate),
        type: 'monthly'
      },
      attendanceData,
      leaveData,
      earnings: {
        basicSalary,
        allowances: salaryStructure.allowances.map(a => ({
          id: a.id,
          name: a.name,
          amount: a.amount
        })),
        totalAllowances,
        overtime: {
          regularHours: attendanceData.regularOvertimeHours,
          regularAmount: regularOvertimePay,
          doubleHours: attendanceData.doubleOvertimeHours,
          doubleAmount: doubleOvertimePay,
          totalHours: attendanceData.overtimeHours,
          totalAmount: totalOvertimePay
        },
        bonus: salaryStructure.bonus.types.map(b => ({
          id: b.name,
          name: b.name,
          amount: b.amount,
          type: 'bonus'
        })),
        totalBonus,
        grossSalary
      },
      deductions: {
        tax: {
          taxableAmount: grossSalary,
          taxAmount,
          taxRate: salaryStructure.tax.taxRate
        },
        unpaidLeaveDeduction: {
          days: leaveData.unpaidLeaveDays,
          amount: unpaidLeaveDeduction
        },
        loan: salaryStructure.deductions
          .filter(d => d.category === 'loan')
          .map(d => ({
            id: d.id,
            name: d.name,
            amount: d.amount,
            installment: d.isRecurring ? d.amount : 0
          })),
        totalLoan,
        insurance,
        providentFund,
        otherDeductions: salaryStructure.deductions
          .filter(d => d.category === 'other')
          .map(d => ({
            id: d.id,
            name: d.name,
            amount: d.amount
          })),
        totalOtherDeductions,
        totalDeductions
      },
      netSalary,
      status: 'calculated',
      branch: employee.branch,
      department: employee.department,
      team: employee.team,
      createdBy: req.user.userId
    });

    await payroll.save();

    // Send notification to employee
    await NotificationService.notifyPayrollGenerated(payroll._id, [employeeId]);

    await payroll.populate('employee', 'firstName lastName fullName email employeeId profilePhoto');
    await payroll.populate('salaryStructure');
    await payroll.populate('organization', 'name');

    res.status(201).json({
      success: true,
      message: 'Payroll processed successfully',
      data: { payroll }
    });
  } catch (error) {
    console.error('❌ Process Payroll Error:', error.message);
    res.status(500).json({
      success: false,
      error: 'Failed to process payroll',
      details: error.message
    });
  }
};

// Get Payroll Records
const getPayrollRecords = async (req, res) => {
  try {
    const { 
      employee, 
      organization, 
      department, 
      status, 
      paymentStatus,
      startDate, 
      endDate, 
      page = 1, 
      limit = 10 
    } = req.query;
    
    const query = {};
    if (employee) query.employee = employee;
    if (organization) query.organization = organization;
    if (department) query.department = department;
    if (status) query.status = status;
    if (paymentStatus) query.paymentStatus = paymentStatus;
    
    if (startDate && endDate) {
      query['payPeriod.startDate'] = { $gte: new Date(startDate) };
      query['payPeriod.endDate'] = { $lte: new Date(endDate) };
    }

    const payrolls = await Payroll.find(query)
      .populate('employee', 'firstName lastName fullName email employeeId profilePhoto')
      .populate('salaryStructure')
      .populate('organization', 'name')
      .populate('branch', 'name')
      .populate('department', 'name')
      .populate('team', 'name')
      .sort({ 'payPeriod.startDate': -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Payroll.countDocuments(query);

    res.status(200).json({
      success: true,
      data: {
        payrolls,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / limit)
        }
      }
    });
  } catch (error) {
    console.error('❌ Get Payroll Records Error:', error.message);
    res.status(500).json({
      success: false,
      error: 'Failed to get payroll records',
      details: error.message
    });
  }
};

// Finalize Payroll
const finalizePayroll = async (req, res) => {
  try {
    const payroll = await Payroll.findById(req.params.id);
    if (!payroll) {
      return res.status(404).json({
        success: false,
        error: 'Payroll not found'
      });
    }

    if (payroll.status === 'finalized') {
      return res.status(400).json({
        success: false,
        error: 'Payroll already finalized'
      });
    }

    payroll.status = 'finalized';
    payroll.finalizedBy = req.user.userId;
    payroll.finalizedAt = new Date();

    await payroll.save();

    res.status(200).json({
      success: true,
      message: 'Payroll finalized successfully',
      data: { payroll }
    });
  } catch (error) {
    console.error('❌ Finalize Payroll Error:', error.message);
    res.status(500).json({
      success: false,
      error: 'Failed to finalize payroll',
      details: error.message
    });
  }
};

// ============ Payslip Generation ============

// Generate Payslip
const generatePayslip = async (req, res) => {
  try {
    const payroll = await Payroll.findById(req.params.id);
    if (!payroll) {
      return res.status(404).json({
        success: false,
        error: 'Payroll not found'
      });
    }

    if (payroll.status !== 'finalized') {
      return res.status(400).json({
        success: false,
        error: 'Payroll must be finalized before generating payslip'
      });
    }

    // Get employee details
    const employee = await Employee.findById(payroll.employee);
    const organization = await Organization.findById(payroll.organization);
    const salaryStructure = await SalaryStructure.findById(payroll.salaryStructure);

    // Create payslip
    const payslip = new Payslip({
      payroll: payroll._id,
      employee: payroll.employee,
      organization: payroll.organization,
      payPeriod: payroll.payPeriod,
      employeeInfo: {
        employeeId: employee.employeeId,
        fullName: employee.fullName,
        email: employee.email,
        designation: employee.designation,
        department: employee.department,
        joinDate: employee.joiningDate,
        bankAccount: employee.salary?.bankAccount || {}
      },
      earnings: {
        basicSalary: payroll.earnings.basicSalary,
        allowances: payroll.earnings.allowances,
        overtime: payroll.earnings.overtime,
        bonus: payroll.earnings.bonus,
        totalEarnings: payroll.earnings.grossSalary
      },
      deductions: {
        tax: payroll.deductions.tax,
        unpaidLeave: payroll.deductions.unpaidLeaveDeduction,
        loan: payroll.deductions.loan,
        insurance: payroll.deductions.insurance,
        providentFund: payroll.deductions.providentFund,
        otherDeductions: payroll.deductions.otherDeductions,
        totalDeductions: payroll.deductions.totalDeductions
      },
      summary: {
        grossSalary: payroll.earnings.grossSalary,
        totalDeductions: payroll.deductions.totalDeductions,
        netSalary: payroll.netSalary,
        currency: salaryStructure?.currency || 'USD'
      },
      paymentInfo: {
        paymentMethod: payroll.paymentDetails.paymentMethod,
        paymentStatus: payroll.paymentStatus
      },
      companyInfo: {
        name: organization.name,
        logo: organization.logo,
        address: organization.address,
        contact: organization.contact,
        email: organization.email
      },
      generatedBy: req.user.userId
    });

    await payslip.save();

    // Link payslip to payroll
    payroll.payslip = payslip._id;
    await payroll.save();

    // Send notification to employee
    await NotificationService.notifyPayslipAvailable(payslip._id, payroll.employee);

    await payslip.populate('employee', 'firstName lastName fullName email employeeId profilePhoto');
    await payslip.populate('organization', 'name');

    res.status(201).json({
      success: true,
      message: 'Payslip generated successfully',
      data: { payslip }
    });
  } catch (error) {
    console.error('❌ Generate Payslip Error:', error.message);
    res.status(500).json({
      success: false,
      error: 'Failed to generate payslip',
      details: error.message
    });
  }
};

// Get Payslips
const getPayslips = async (req, res) => {
  try {
    const { employee, organization, paymentStatus, page = 1, limit = 10 } = req.query;
    
    const query = {};
    if (employee) query.employee = employee;
    if (organization) query.organization = organization;
    if (paymentStatus) query['paymentInfo.paymentStatus'] = paymentStatus;

    const payslips = await Payslip.find(query)
      .populate('employee', 'firstName lastName fullName email employeeId profilePhoto')
      .populate('organization', 'name')
      .populate('payroll')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Payslip.countDocuments(query);

    res.status(200).json({
      success: true,
      data: {
        payslips,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / limit)
        }
      }
    });
  } catch (error) {
    console.error('❌ Get Payslips Error:', error.message);
    res.status(500).json({
      success: false,
      error: 'Failed to get payslips',
      details: error.message
    });
  }
};

// Update Payment Status
const updatePaymentStatus = async (req, res) => {
  try {
    const { paymentStatus, paymentMethod, transactionId, paymentDate } = req.body;
    
    const payroll = await Payroll.findById(req.params.id);
    if (!payroll) {
      return res.status(404).json({
        success: false,
        error: 'Payroll not found'
      });
    }

    payroll.paymentStatus = paymentStatus;
    payroll.paymentDetails.paymentMethod = paymentMethod;
    payroll.paymentDetails.transactionId = transactionId;
    payroll.paymentDetails.paymentDate = paymentDate || new Date();
    payroll.paymentDetails.processedBy = req.user.userId;

    await payroll.save();

    // Update payslip payment status if exists
    if (payroll.payslip) {
      const payslip = await Payslip.findById(payroll.payslip);
      if (payslip) {
        payslip.paymentInfo.paymentStatus = paymentStatus;
        payslip.paymentInfo.paymentDate = paymentDate || new Date();
        payslip.paymentInfo.transactionId = transactionId;
        await payslip.save();
      }
    }

    res.status(200).json({
      success: true,
      message: 'Payment status updated successfully',
      data: { payroll }
    });
  } catch (error) {
    console.error('❌ Update Payment Status Error:', error.message);
    res.status(500).json({
      success: false,
      error: 'Failed to update payment status',
      details: error.message
    });
  }
};

module.exports = {
  // Salary Structure
  createSalaryStructure,
  getSalaryStructure,
  updateSalaryStructure,
  
  // Payroll Processing
  processPayroll,
  getPayrollRecords,
  finalizePayroll,
  
  // Payslip Generation
  generatePayslip,
  getPayslips,
  
  // Payment Management
  updatePaymentStatus
};