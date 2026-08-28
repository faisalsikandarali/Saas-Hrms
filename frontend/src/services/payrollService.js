import { nodeApi } from './api'

export const payrollService = {
  // Salary Structure Routes
  createSalaryStructure: (data) => nodeApi.post('/api/payroll/salary-structure', data),
  getSalaryStructure: (params) => nodeApi.get('/api/payroll/salary-structure', { params }),
  updateSalaryStructure: (id, data) => nodeApi.put(`/api/payroll/salary-structure/${id}`, data),
  
  // Payroll Processing Routes
  processPayroll: (data) => nodeApi.post('/api/payroll/process', data),
  getPayrollRecords: (params) => nodeApi.get('/api/payroll', { params }),
  finalizePayroll: (id) => nodeApi.patch(`/api/payroll/${id}/finalize`),
  
  // Payslip Routes
  generatePayslip: (id) => nodeApi.post(`/api/payroll/${id}/payslip`),
  getPayslips: (params) => nodeApi.get('/api/payroll/payslips', { params }),
  updatePaymentStatus: (id, data) => nodeApi.patch(`/api/payroll/${id}/payment-status`, data)
}
