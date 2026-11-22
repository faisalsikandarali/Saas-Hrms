import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { payrollService } from '../services/payrollService';
import { employeeService } from '../services/employeeService';
import { pdfService } from '../services/pdfService';
import UserAvatar from '../components/UserAvatar';
import './PayrollManagement.css';

const PayrollManagement = () => {
  const { user } = useAuth();
  const [payrollRecords, setPayrollRecords] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [modalType, setModalType] = useState('process'); // process, payslip
  const [selectedRecord, setSelectedRecord] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterPaymentStatus, setFilterPaymentStatus] = useState('all');
  const [formData, setFormData] = useState({
    employee: '',
    startDate: '',
    endDate: '',
    payPeriodType: 'monthly'
  });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    fetchPayrollRecords();
    fetchEmployees();
  }, []);

  const fetchPayrollRecords = async () => {
    try {
      setLoading(true);
      const response = await payrollService.getPayrollRecords();
      if (response.data.success) {
        setPayrollRecords(response.data.data.payrolls || []);
      }
    } catch (err) {
      setError('Failed to fetch payroll records');
    } finally {
      setLoading(false);
    }
  };

  const fetchEmployees = async () => {
    try {
      const response = await employeeService.getAll();
      if (response.data.success) {
        setEmployees(response.data.data.employees || []);
      }
    } catch (err) {
      console.error('Failed to fetch employees');
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value
    });
  };

  const handleProcessPayroll = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    try {
      await payrollService.processPayroll(formData);
      setSuccess('Payroll processed successfully');
      setShowModal(false);
      resetForm();
      fetchPayrollRecords();
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError(err.response?.data?.error || 'Processing failed');
    }
  };

  const handleFinalize = async (id) => {
    if (!window.confirm('Are you sure you want to finalize this payroll?')) return;

    try {
      await payrollService.finalizePayroll(id);
      setSuccess('Payroll finalized successfully');
      fetchPayrollRecords();
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError(err.response?.data?.error || 'Finalization failed');
    }
  };

  const handleGeneratePayslip = async (id) => {
    try {
      await payrollService.generatePayslip(id);
      setSuccess('Payslip generated successfully');
      fetchPayrollRecords();
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError(err.response?.data?.error || 'Payslip generation failed');
    }
  };

  const handleDownloadPayrollPDF = (payrollData) => {
    const reportData = {
      period: payrollData.payPeriod,
      currency: '$',
      totalEmployees: payrollData.employees?.length || 0,
      totalPayroll: payrollData.totalPayroll || 0,
      averageSalary: payrollData.employees?.length ? (payrollData.totalPayroll / payrollData.employees.length) : 0,
      totalOvertime: payrollData.totalOvertime || 0,
      totalDeductions: payrollData.totalDeductions || 0,
      netPayroll: payrollData.netPayroll || 0,
      employees: payrollData.employees?.map(emp => ({
        name: emp.name,
        employeeId: emp.employeeId,
        department: emp.department,
        baseSalary: emp.baseSalary || 0,
        overtime: emp.overtime || 0,
        deductions: emp.deductions || 0,
        netPay: emp.netPay || 0
      })) || []
    };
    
    pdfService.generatePayrollReportPDF(reportData);
  };

  const handleUpdatePaymentStatus = async (id, status) => {
    try {
      await payrollService.updatePaymentStatus(id, { paymentStatus: status });
      setSuccess(`Payment marked as ${status}`);
      fetchPayrollRecords();
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError(err.response?.data?.error || 'Status update failed');
    }
  };

  const resetForm = () => {
    setFormData({
      employee: '',
      startDate: '',
      endDate: '',
      payPeriodType: 'monthly'
    });
  };

  const openModal = (type, record = null) => {
    setModalType(type);
    setSelectedRecord(record);
    if (record) {
      setFormData({
        ...formData,
        employee: record.employee?._id || record.employee,
        startDate: record.payPeriod?.startDate ? record.payPeriod.startDate.split('T')[0] : '',
        endDate: record.payPeriod?.endDate ? record.payPeriod.endDate.split('T')[0] : ''
      });
    }
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setSelectedRecord(null);
    resetForm();
  };

  const getEmployeeName = (emp) => {
    if (!emp) return 'Unknown';
    if (typeof emp === 'object') {
      const full = emp.fullName || `${emp.firstName || ''} ${emp.lastName || ''}`.trim() || emp.name;
      if (full) return full;
      if (emp._id) {
        const found = employees.find(e => (e._id === emp._id || e.id === emp._id));
        if (found) return found.fullName || `${found.firstName} ${found.lastName}`.trim();
      }
      return 'Unknown';
    }
    const found = employees.find(e => (e._id === emp || e.id === emp));
    return found ? (found.fullName || `${found.firstName} ${found.lastName}`.trim()) : 'Unknown';
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'draft': return '#6c757d';
      case 'calculated': return '#17a2b8';
      case 'finalized': return '#28a745';
      case 'paid': return '#28a745';
      default: return '#6c757d';
    }
  };

  const getPaymentStatusColor = (status) => {
    switch (status) {
      case 'pending': return '#ffc107';
      case 'processing': return '#17a2b8';
      case 'paid': return '#28a745';
      case 'failed': return '#dc3545';
      case 'cancelled': return '#6c757d';
      default: return '#6c757d';
    }
  };

  const filteredRecords = payrollRecords.filter(record => {
    const matchesSearch = getEmployeeName(record.employee).toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = filterStatus === 'all' || record.status === filterStatus;
    const matchesPaymentStatus = filterPaymentStatus === 'all' || record.paymentStatus === filterPaymentStatus;
    
    return matchesSearch && matchesStatus && matchesPaymentStatus;
  });

  const stats = {
    total: payrollRecords.length,
    pending: payrollRecords.filter(r => r.paymentStatus === 'pending').length,
    paid: payrollRecords.filter(r => r.paymentStatus === 'paid').length,
    totalAmount: payrollRecords.reduce((sum, r) => sum + (r.netSalary || 0), 0)
  };

  if (user?.role !== 'super_admin' && user?.role !== 'hr_manager' && user?.role !== 'payroll_finance') {
    return (
      <div className="access-denied">
        <i className="fas fa-lock"></i>
        <h2>Access Denied</h2>
        <p>You don't have permission to access this page.</p>
      </div>
    );
  }

  return (
    <div className="payroll-management">
      <div className="page-header">
        <div className="header-content">
          <h1>
            <i className="fas fa-money-bill-wave"></i>
            Payroll Management
          </h1>
          <p>Process and manage employee payroll</p>
        </div>
        <button className="btn-primary" onClick={() => openModal('process')}>
          <i className="fas fa-calculator"></i>
          Process Payroll
        </button>
      </div>

      {/* Statistics Cards */}
      <div className="stats-grid">
        <div className="stat-card blue">
          <div className="stat-icon">
            <i className="fas fa-file-invoice-dollar"></i>
          </div>
          <div className="stat-info">
            <h3>{stats.total}</h3>
            <p>Total Records</p>
          </div>
        </div>
        <div className="stat-card yellow">
          <div className="stat-icon">
            <i className="fas fa-clock"></i>
          </div>
          <div className="stat-info">
            <h3>{stats.pending}</h3>
            <p>Pending</p>
          </div>
        </div>
        <div className="stat-card green">
          <div className="stat-icon">
            <i className="fas fa-check-circle"></i>
          </div>
          <div className="stat-info">
            <h3>{stats.paid}</h3>
            <p>Paid</p>
          </div>
        </div>
        <div className="stat-card purple">
          <div className="stat-icon">
            <i className="fas fa-dollar-sign"></i>
          </div>
          <div className="stat-info">
            <h3>${stats.totalAmount.toLocaleString()}</h3>
            <p>Total Paid</p>
          </div>
        </div>
      </div>

      {success && (
        <div className="alert alert-success">
          <i className="fas fa-check-circle"></i>
          {success}
        </div>
      )}

      {error && (
        <div className="alert alert-error">
          <i className="fas fa-exclamation-circle"></i>
          {error}
        </div>
      )}

      {/* Filters */}
      <div className="filters-bar">
        <div className="search-box">
          <i className="fas fa-search"></i>
          <input
            type="text"
            placeholder="Search by employee..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <div className="filter-group">
          <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)}>
            <option value="all">All Status</option>
            <option value="draft">Draft</option>
            <option value="calculated">Calculated</option>
            <option value="finalized">Finalized</option>
            <option value="paid">Paid</option>
          </select>
          <select value={filterPaymentStatus} onChange={(e) => setFilterPaymentStatus(e.target.value)}>
            <option value="all">All Payment Status</option>
            <option value="pending">Pending</option>
            <option value="processing">Processing</option>
            <option value="paid">Paid</option>
            <option value="failed">Failed</option>
          </select>
        </div>
      </div>

      {loading ? (
        <div className="loading">
          <i className="fas fa-spinner fa-spin"></i>
          Loading payroll records...
        </div>
      ) : (
        <div className="payroll-table">
          {filteredRecords.length === 0 ? (
            <div className="empty-state">
              <i className="fas fa-money-bill-wave"></i>
              <h3>No Payroll Records Found</h3>
              <p>Process payroll to get started</p>
            </div>
          ) : (
            <table>
              <thead>
                <tr>
                  <th>Employee</th>
                  <th>Pay Period</th>
                  <th>Basic Salary</th>
                  <th>Allowances</th>
                  <th>Deductions</th>
                  <th>Net Salary</th>
                  <th>Status</th>
                  <th>Payment</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredRecords.map((record) => {
                  const empData = (typeof record.employee === 'object' && record.employee?._id)
                    ? record.employee
                    : employees.find(e => e._id === (record.employee?._id || record.employee));
                  const empPhoto = empData?.profilePhoto || empData?.user?.avatar;
                  const empName = getEmployeeName(record.employee);

                  return (
                    <tr key={record._id}>
                      <td>
                        <div className="employee-cell" style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                          <UserAvatar
                            src={empPhoto}
                            name={empName}
                            size="sm"
                          />
                          <span style={{ fontWeight: 600 }}>{empName}</span>
                        </div>
                      </td>
                    <td>
                      <div className="period-cell">
                        <div>{new Date(record.payPeriod?.startDate).toLocaleDateString()}</div>
                        <div className="to">to</div>
                        <div>{new Date(record.payPeriod?.endDate).toLocaleDateString()}</div>
                      </div>
                    </td>
                    <td>${record.earnings?.basicSalary?.toLocaleString() || 0}</td>
                    <td>${record.earnings?.totalAllowances?.toLocaleString() || 0}</td>
                    <td>${record.deductions?.totalDeductions?.toLocaleString() || 0}</td>
                    <td className="net-salary">${record.netSalary?.toLocaleString() || 0}</td>
                    <td>
                      <span 
                        className="status-badge" 
                        style={{ backgroundColor: `${getStatusColor(record.status)}20`, color: getStatusColor(record.status) }}
                      >
                        {record.status}
                      </span>
                    </td>
                    <td>
                      <span 
                        className="status-badge" 
                        style={{ backgroundColor: `${getPaymentStatusColor(record.paymentStatus)}20`, color: getPaymentStatusColor(record.paymentStatus) }}
                      >
                        {record.paymentStatus}
                      </span>
                    </td>
                    <td>
                      <div className="action-buttons">
                        {record.status === 'calculated' && (
                          <button className="btn-icon" onClick={() => handleFinalize(record._id)} title="Finalize">
                            <i className="fas fa-check"></i>
                          </button>
                        )}
                        {record.status === 'finalized' && (
                          <>
                            {!record.payslip && (
                              <button className="btn-icon" onClick={() => handleGeneratePayslip(record._id)} title="Generate Payslip">
                                <i className="fas fa-file-invoice"></i>
                              </button>
                            )}
                            <button className="btn-icon" onClick={() => handleDownloadPayrollPDF(record)} title="Download PDF">
                              <i className="fas fa-file-pdf"></i>
                            </button>
                          </>
                        )}
                        {record.paymentStatus === 'pending' && (
                          <button className="btn-icon btn-success" onClick={() => handleUpdatePaymentStatus(record._id, 'paid')} title="Mark as Paid">
                            <i className="fas fa-dollar-sign"></i>
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
              </tbody>
            </table>
          )}
        </div>
      )}

      {/* Modal */}
      {showModal && modalType === 'process' && (
        <div className="modal-overlay" onClick={closeModal}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Process Payroll</h2>
              <button className="btn-close" onClick={closeModal}>
                <i className="fas fa-times"></i>
              </button>
            </div>

            <form onSubmit={handleProcessPayroll} className="modal-body">
              <div className="form-section">
                <h3>Payroll Details</h3>
                <div className="form-group">
                  <label>Employee *</label>
                  <select name="employee" value={formData.employee} onChange={handleInputChange} required>
                    <option value="">Select Employee</option>
                    {employees.map(emp => (
                      <option key={emp._id} value={emp._id}>{emp.firstName} {emp.lastName}</option>
                    ))}
                  </select>
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label>Start Date *</label>
                    <input
                      type="date"
                      name="startDate"
                      value={formData.startDate}
                      onChange={handleInputChange}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label>End Date *</label>
                    <input
                      type="date"
                      name="endDate"
                      value={formData.endDate}
                      onChange={handleInputChange}
                      required
                    />
                  </div>
                </div>
                <div className="form-group">
                  <label>Pay Period Type</label>
                  <select name="payPeriodType" value={formData.payPeriodType} onChange={handleInputChange}>
                    <option value="monthly">Monthly</option>
                    <option value="bi_weekly">Bi-Weekly</option>
                    <option value="weekly">Weekly</option>
                    <option value="custom">Custom</option>
                  </select>
                </div>
              </div>

              <div className="modal-footer">
                <button type="button" className="btn-secondary" onClick={closeModal}>
                  Cancel
                </button>
                <button type="submit" className="btn-primary">
                  <i className="fas fa-calculator"></i>
                  Process Payroll
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default PayrollManagement;
