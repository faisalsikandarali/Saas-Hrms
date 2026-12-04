const NotificationService = require('../services/notificationService');
const { prisma, withCompat, getTenantOrg } = require('../config/prisma');

const EMP_SELECT = { id: true, firstName: true, lastName: true, email: true, employeeId: true, profilePhoto: true };

// ============ Salary Structure Management ============

const createSalaryStructure = async (req, res) => {
  try {
    const orgId = getTenantOrg(req) || req.body.organizationId || req.body.organization;
    const empId = req.body.employeeId || req.body.employee;

    const salaryStructure = await prisma.salaryStructure.create({
      data: {
        employeeId: empId,
        organizationId: orgId,
        basicSalary: Number(req.body.basicSalary) || 0,
        currency: req.body.currency || 'USD',
        allowances: req.body.allowances || [],
        deductions: req.body.deductions || [],
        overtime: req.body.overtime || { enabled: true, regularRate: 1.5, doubleRate: 2.0, hourlyRate: 0 },
        bonus: req.body.bonus || { enabled: true, types: [] },
        tax: req.body.tax || { enabled: true, taxBracket: 'flat', taxRate: 0, exemptions: [], taxSlabs: [] },
        bankDetails: req.body.bankDetails || {},
        effectiveDate: req.body.effectiveDate ? new Date(req.body.effectiveDate) : new Date(),
        status: req.body.status || 'active',
        notes: req.body.notes || null,
        createdById: req.user.userId
      },
      include: {
        employee: { select: EMP_SELECT },
        organization: { select: { id: true, name: true } }
      }
    });

    res.status(201).json({
      success: true,
      message: 'Salary structure created successfully',
      data: { salaryStructure: withCompat(salaryStructure) }
    });
  } catch (error) {
    console.error('❌ Create Salary Structure Error:', error.message);
    res.status(500).json({ success: false, error: 'Failed to create salary structure', details: error.message });
  }
};

const getSalaryStructure = async (req, res) => {
  try {
    const { employeeId, organization, status } = req.query;
    const where = {};
    const tenantOrg = getTenantOrg(req);
    if (tenantOrg) where.organizationId = tenantOrg;
    else if (organization) where.organizationId = organization;
    if (employeeId) where.employeeId = employeeId;
    if (status) where.status = status;

    const salaryStructures = await prisma.salaryStructure.findMany({
      where,
      include: {
        employee: { select: EMP_SELECT },
        organization: { select: { id: true, name: true } }
      },
      orderBy: { effectiveDate: 'desc' }
    });

    res.status(200).json({
      success: true,
      data: { salaryStructures: withCompat(salaryStructures) }
    });
  } catch (error) {
    console.error('❌ Get Salary Structure Error:', error.message);
    res.status(500).json({ success: false, error: 'Failed to get salary structure', details: error.message });
  }
};

const updateSalaryStructure = async (req, res) => {
  try {
    const existing = await prisma.salaryStructure.findUnique({ where: { id: req.params.id } });
    if (!existing) {
      return res.status(404).json({ success: false, error: 'Salary structure not found' });
    }

    const allowed = ['basicSalary', 'currency', 'allowances', 'deductions', 'overtime', 'bonus', 'tax', 'bankDetails', 'status', 'notes'];
    const data = { updatedById: req.user.userId };
    for (const k of allowed) {
      if (req.body[k] !== undefined) {
        data[k] = k === 'basicSalary' ? Number(req.body[k]) : req.body[k];
      }
    }
    if (req.body.effectiveDate) data.effectiveDate = new Date(req.body.effectiveDate);

    const salaryStructure = await prisma.salaryStructure.update({
      where: { id: existing.id },
      data,
      include: {
        employee: { select: EMP_SELECT },
        organization: { select: { id: true, name: true } }
      }
    });

    res.status(200).json({
      success: true,
      message: 'Salary structure updated successfully',
      data: { salaryStructure: withCompat(salaryStructure) }
    });
  } catch (error) {
    console.error('❌ Update Salary Structure Error:', error.message);
    res.status(500).json({ success: false, error: 'Failed to update salary structure', details: error.message });
  }
};

// ============ Payroll Processing ============

const processPayroll = async (req, res) => {
  try {
    const { employeeId, salaryStructureId, startDate, endDate } = req.body;

    const [employee, salaryStructure] = await Promise.all([
      prisma.employee.findUnique({ where: { id: employeeId } }),
      prisma.salaryStructure.findUnique({ where: { id: salaryStructureId } })
    ]);

    if (!employee) return res.status(404).json({ success: false, error: 'Employee not found' });
    if (!salaryStructure) return res.status(404).json({ success: false, error: 'Salary structure not found' });

    const start = new Date(startDate);
    const end = new Date(endDate);

    const [attendanceRecords, leaveRecords] = await Promise.all([
      prisma.attendance.findMany({
        where: { employeeId, date: { gte: start, lte: end } }
      }),
      prisma.leave.findMany({
        where: {
          employeeId,
          status: 'approved',
          startDate: { lte: end },
          endDate: { gte: start }
        },
        include: { leaveType: true }
      })
    ]);

    const attendanceData = {
      totalDays: attendanceRecords.length,
      presentDays: attendanceRecords.filter(a => a.status === 'present').length,
      absentDays: attendanceRecords.filter(a => a.status === 'absent').length,
      lateDays: attendanceRecords.filter(a => a.status === 'late').length,
      halfDays: attendanceRecords.filter(a => a.status === 'half_day').length,
      workingHours: attendanceRecords.reduce((sum, a) => sum + (a.workingHours?.net || 0), 0),
      overtimeHours: attendanceRecords.reduce((sum, a) => sum + (a.overtime?.totalMinutes || 0) / 60, 0),
      regularOvertimeHours: attendanceRecords.reduce((sum, a) => sum + (a.overtime?.regular?.minutes || 0) / 60, 0),
      doubleOvertimeHours: attendanceRecords.reduce((sum, a) => sum + (a.overtime?.double?.minutes || 0) / 60, 0)
    };

    const leaveData = {
      paidLeaveDays: leaveRecords.filter(l => l.leaveType?.isPaid).reduce((sum, l) => sum + l.totalDays, 0),
      unpaidLeaveDays: leaveRecords.filter(l => !l.leaveType?.isPaid).reduce((sum, l) => sum + l.totalDays, 0),
      totalLeaveDays: leaveRecords.reduce((sum, l) => sum + l.totalDays, 0)
    };

    const allowancesArr = Array.isArray(salaryStructure.allowances) ? salaryStructure.allowances : [];
    const deductionsArr = Array.isArray(salaryStructure.deductions) ? salaryStructure.deductions : [];
    const otConf = salaryStructure.overtime || { hourlyRate: 0, regularRate: 1.5, doubleRate: 2.0 };
    const bonusConf = salaryStructure.bonus || { enabled: false, types: [] };
    const taxConf = salaryStructure.tax || { enabled: false, taxBracket: 'flat', taxRate: 0, exemptions: [], taxSlabs: [] };

    const basicSalary = salaryStructure.basicSalary || 0;
    const totalAllowances = allowancesArr.reduce((sum, a) => sum + (Number(a.amount) || 0), 0);
    const regularOvertimePay = attendanceData.regularOvertimeHours * (otConf.hourlyRate || 0) * (otConf.regularRate || 1.5);
    const doubleOvertimePay = attendanceData.doubleOvertimeHours * (otConf.hourlyRate || 0) * (otConf.doubleRate || 2.0);
    const totalOvertimePay = regularOvertimePay + doubleOvertimePay;

    const bonusTypes = Array.isArray(bonusConf.types) ? bonusConf.types : [];
    const totalBonus = bonusConf.enabled ? bonusTypes.reduce((sum, b) => sum + (Number(b.amount) || 0), 0) : 0;
    const grossSalary = basicSalary + totalAllowances + totalOvertimePay + totalBonus;

    let taxAmount = 0;
    if (taxConf.enabled) {
      if (taxConf.taxBracket === 'flat') {
        taxAmount = grossSalary * ((taxConf.taxRate || 0) / 100);
      } else if (taxConf.taxBracket === 'progressive' && Array.isArray(taxConf.taxSlabs)) {
        const exemptionsSum = Array.isArray(taxConf.exemptions) ? taxConf.exemptions.reduce((sum, e) => sum + (e.amount || 0), 0) : 0;
        const taxableAmount = grossSalary - exemptionsSum;
        for (const slab of taxConf.taxSlabs) {
          if (taxableAmount > slab.min) {
            const slabMax = slab.max || taxableAmount;
            const slabAmount = Math.min(taxableAmount, slabMax) - slab.min;
            taxAmount += slabAmount * ((slab.rate || 0) / 100);
          }
        }
      }
    }

    const unpaidLeaveDeduction = 0;
    const totalLoan = deductionsArr.filter(d => d.category === 'loan').reduce((sum, d) => sum + (Number(d.amount) || 0), 0);
    const insurance = deductionsArr.filter(d => d.category === 'insurance').reduce((sum, d) => sum + (Number(d.amount) || 0), 0);
    const providentFund = deductionsArr.filter(d => d.category === 'provident_fund').reduce((sum, d) => sum + (Number(d.amount) || 0), 0);
    const totalOtherDeductions = deductionsArr.filter(d => d.category === 'other').reduce((sum, d) => sum + (Number(d.amount) || 0), 0);
    const totalDeductions = taxAmount + unpaidLeaveDeduction + totalLoan + insurance + providentFund + totalOtherDeductions;
    const netSalary = grossSalary - totalDeductions;

    const payroll = await prisma.payroll.create({
      data: {
        employeeId,
        organizationId: employee.organizationId,
        salaryStructureId,
        payPeriod: { startDate: start, endDate: end, type: 'monthly' },
        attendanceData,
        leaveData,
        earnings: {
          basicSalary,
          allowances: allowancesArr.map(a => ({ id: a.id, name: a.name, amount: a.amount })),
          totalAllowances,
          overtime: {
            regularHours: attendanceData.regularOvertimeHours,
            regularAmount: regularOvertimePay,
            doubleHours: attendanceData.doubleOvertimeHours,
            doubleAmount: doubleOvertimePay,
            totalHours: attendanceData.overtimeHours,
            totalAmount: totalOvertimePay
          },
          bonus: bonusTypes.map(b => ({ id: b.name, name: b.name, amount: b.amount, type: 'bonus' })),
          totalBonus,
          grossSalary
        },
        deductions: {
          tax: { taxableAmount: grossSalary, taxAmount, taxRate: taxConf.taxRate || 0 },
          unpaidLeaveDeduction: { days: leaveData.unpaidLeaveDays, amount: unpaidLeaveDeduction },
          loan: deductionsArr.filter(d => d.category === 'loan').map(d => ({
            id: d.id, name: d.name, amount: d.amount, installment: d.isRecurring ? d.amount : 0
          })),
          totalLoan,
          insurance,
          providentFund,
          otherDeductions: deductionsArr.filter(d => d.category === 'other').map(d => ({
            id: d.id, name: d.name, amount: d.amount
          })),
          totalOtherDeductions,
          totalDeductions
        },
        netSalary,
        currency: salaryStructure.currency || 'USD',
        status: 'calculated',
        payment: { paymentStatus: 'pending', paymentMethod: 'bank_transfer' },
        createdById: req.user.userId
      },
      include: {
        employee: { select: EMP_SELECT },
        salaryStructure: true,
        organization: { select: { id: true, name: true } }
      }
    });

    await NotificationService.notifyPayrollGenerated(payroll.id, [employeeId]);

    res.status(201).json({
      success: true,
      message: 'Payroll processed successfully',
      data: { payroll: withCompat(payroll) }
    });
  } catch (error) {
    console.error('❌ Process Payroll Error:', error.message);
    res.status(500).json({ success: false, error: 'Failed to process payroll', details: error.message });
  }
};

const getPayrollRecords = async (req, res) => {
  try {
    const { employee, organization, status, page = 1, limit = 10 } = req.query;
    const pageNum = parseInt(page) || 1;
    const limitNum = parseInt(limit) || 10;

    const where = {};
    const tenantOrg = getTenantOrg(req);
    if (tenantOrg) where.organizationId = tenantOrg;
    else if (organization) where.organizationId = organization;
    if (employee) where.employeeId = employee;
    if (status) where.status = status;

    const [payrolls, total] = await Promise.all([
      prisma.payroll.findMany({
        where,
        include: {
          employee: { select: EMP_SELECT },
          salaryStructure: true,
          organization: { select: { id: true, name: true } }
        },
        orderBy: { createdAt: 'desc' },
        take: limitNum,
        skip: (pageNum - 1) * limitNum
      }),
      prisma.payroll.count({ where })
    ]);

    res.status(200).json({
      success: true,
      data: {
        payrolls: withCompat(payrolls),
        pagination: { page: pageNum, limit: limitNum, total, pages: Math.ceil(total / limitNum) }
      }
    });
  } catch (error) {
    console.error('❌ Get Payroll Records Error:', error.message);
    res.status(500).json({ success: false, error: 'Failed to get payroll records', details: error.message });
  }
};

const finalizePayroll = async (req, res) => {
  try {
    const payroll = await prisma.payroll.findUnique({ where: { id: req.params.id } });
    if (!payroll) return res.status(404).json({ success: false, error: 'Payroll not found' });
    if (payroll.status === 'finalized') return res.status(400).json({ success: false, error: 'Payroll already finalized' });

    const updated = await prisma.payroll.update({
      where: { id: payroll.id },
      data: { status: 'finalized', updatedById: req.user.userId }
    });

    res.status(200).json({
      success: true,
      message: 'Payroll finalized successfully',
      data: { payroll: withCompat(updated) }
    });
  } catch (error) {
    console.error('❌ Finalize Payroll Error:', error.message);
    res.status(500).json({ success: false, error: 'Failed to finalize payroll', details: error.message });
  }
};

// ============ Payslip Generation ============

const generatePayslip = async (req, res) => {
  try {
    const payroll = await prisma.payroll.findUnique({ where: { id: req.params.id } });
    if (!payroll) return res.status(404).json({ success: false, error: 'Payroll not found' });
    if (payroll.status !== 'finalized') {
      return res.status(400).json({ success: false, error: 'Payroll must be finalized before generating payslip' });
    }

    const [employee, organization, salaryStructure] = await Promise.all([
      prisma.employee.findUnique({
        where: { id: payroll.employeeId },
        include: { department: true, designation: true }
      }),
      prisma.organization.findUnique({ where: { id: payroll.organizationId } }),
      prisma.salaryStructure.findUnique({ where: { id: payroll.salaryStructureId } })
    ]);

    const payslipNumber = `PS-${Date.now().toString().slice(-8)}`;
    const payslip = await prisma.payslip.create({
      data: {
        payrollId: payroll.id,
        employeeId: payroll.employeeId,
        organizationId: payroll.organizationId,
        payslipNumber,
        payPeriod: payroll.payPeriod,
        employeeInfo: {
          employeeId: employee.employeeId,
          fullName: `${employee.firstName} ${employee.lastName}`,
          email: employee.email,
          designation: employee.designation?.title || 'Staff',
          department: employee.department?.name || 'General',
          joinDate: employee.joiningDate,
          bankAccount: employee.salary?.bankAccount || salaryStructure?.bankDetails || {}
        },
        earnings: {
          basicSalary: payroll.earnings?.basicSalary || 0,
          allowances: payroll.earnings?.allowances || [],
          overtime: payroll.earnings?.overtime || {},
          bonus: payroll.earnings?.bonus || [],
          totalEarnings: payroll.earnings?.grossSalary || 0
        },
        deductions: {
          tax: payroll.deductions?.tax || {},
          unpaidLeave: payroll.deductions?.unpaidLeaveDeduction || {},
          loan: payroll.deductions?.loan || [],
          insurance: payroll.deductions?.insurance || 0,
          providentFund: payroll.deductions?.providentFund || 0,
          otherDeductions: payroll.deductions?.otherDeductions || [],
          totalDeductions: payroll.deductions?.totalDeductions || 0
        },
        summary: {
          grossSalary: payroll.earnings?.grossSalary || 0,
          totalDeductions: payroll.deductions?.totalDeductions || 0,
          netSalary: payroll.netSalary,
          currency: salaryStructure?.currency || payroll.currency || 'USD'
        },
        payment: payroll.payment || { paymentMethod: 'bank_transfer', paymentStatus: 'pending' },
        status: 'generated',
        createdById: req.user.userId
      },
      include: {
        employee: { select: EMP_SELECT },
        organization: { select: { id: true, name: true } }
      }
    });

    await NotificationService.notifyPayslipAvailable(payslip.id, payroll.employeeId);

    res.status(201).json({
      success: true,
      message: 'Payslip generated successfully',
      data: { payslip: withCompat(payslip) }
    });
  } catch (error) {
    console.error('❌ Generate Payslip Error:', error.message);
    res.status(500).json({ success: false, error: 'Failed to generate payslip', details: error.message });
  }
};

const getPayslips = async (req, res) => {
  try {
    const { employee, organization, page = 1, limit = 10 } = req.query;
    const pageNum = parseInt(page) || 1;
    const limitNum = parseInt(limit) || 10;

    const where = {};
    const tenantOrg = getTenantOrg(req);
    if (tenantOrg) where.organizationId = tenantOrg;
    else if (organization) where.organizationId = organization;
    if (employee) where.employeeId = employee;

    const [payslips, total] = await Promise.all([
      prisma.payslip.findMany({
        where,
        include: {
          employee: { select: EMP_SELECT },
          organization: { select: { id: true, name: true } },
          payroll: true
        },
        orderBy: { createdAt: 'desc' },
        take: limitNum,
        skip: (pageNum - 1) * limitNum
      }),
      prisma.payslip.count({ where })
    ]);

    res.status(200).json({
      success: true,
      data: {
        payslips: withCompat(payslips),
        pagination: { page: pageNum, limit: limitNum, total, pages: Math.ceil(total / limitNum) }
      }
    });
  } catch (error) {
    console.error('❌ Get Payslips Error:', error.message);
    res.status(500).json({ success: false, error: 'Failed to get payslips', details: error.message });
  }
};

const updatePaymentStatus = async (req, res) => {
  try {
    const { paymentStatus, paymentMethod, transactionId, paymentDate } = req.body;
    const payroll = await prisma.payroll.findUnique({ where: { id: req.params.id } });
    if (!payroll) return res.status(404).json({ success: false, error: 'Payroll not found' });

    const paymentObj = {
      ...(payroll.payment || {}),
      paymentStatus,
      paymentMethod: paymentMethod || payroll.payment?.paymentMethod || 'bank_transfer',
      transactionId,
      paymentDate: paymentDate || new Date(),
      processedBy: req.user.userId
    };

    const updated = await prisma.$transaction(async (tx) => {
      const p = await tx.payroll.update({
        where: { id: payroll.id },
        data: {
          payment: paymentObj,
          status: paymentStatus === 'paid' ? 'paid' : payroll.status
        }
      });

      await tx.payslip.updateMany({
        where: { payrollId: payroll.id },
        data: { payment: paymentObj }
      });

      return p;
    });

    res.status(200).json({
      success: true,
      message: 'Payment status updated successfully',
      data: { payroll: withCompat(updated) }
    });
  } catch (error) {
    console.error('❌ Update Payment Status Error:', error.message);
    res.status(500).json({ success: false, error: 'Failed to update payment status', details: error.message });
  }
};

module.exports = {
  createSalaryStructure,
  getSalaryStructure,
  updateSalaryStructure,
  processPayroll,
  getPayrollRecords,
  finalizePayroll,
  generatePayslip,
  getPayslips,
  updatePaymentStatus
};
