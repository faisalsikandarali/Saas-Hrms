const express = require('express');
const router = express.Router();
const { authenticate, authorize } = require('../middleware/authMiddleware');
const {
  createSalaryStructure,
  getSalaryStructure,
  updateSalaryStructure,
  processPayroll,
  getPayrollRecords,
  finalizePayroll,
  generatePayslip,
  getPayslips,
  updatePaymentStatus
} = require('../controllers/payrollController');

// ============ Salary Structure Routes ============
router.post('/salary-structure', authenticate, authorize('super_admin', 'hr_manager'), createSalaryStructure);
router.get('/salary-structure', authenticate, getSalaryStructure);
router.put('/salary-structure/:id', authenticate, authorize('super_admin', 'hr_manager'), updateSalaryStructure);

// ============ Payroll Processing Routes ============
router.post('/process', authenticate, authorize('super_admin', 'hr_manager', 'payroll_finance'), processPayroll);
router.get('/', authenticate, getPayrollRecords);

// ============ Payslip Routes (must come before /:id routes) ============
router.get('/payslips', authenticate, getPayslips);

// ============ Individual Payroll Routes ============
router.patch('/:id/finalize', authenticate, authorize('super_admin', 'hr_manager', 'payroll_finance'), finalizePayroll);
router.post('/:id/payslip', authenticate, authorize('super_admin', 'hr_manager', 'payroll_finance'), generatePayslip);
router.patch('/:id/payment-status', authenticate, authorize('super_admin', 'hr_manager', 'payroll_finance'), updatePaymentStatus);

module.exports = router;