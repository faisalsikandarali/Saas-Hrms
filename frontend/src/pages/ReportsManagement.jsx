import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { reportsService } from '../services/reportsService';
import { pdfService } from '../services/pdfService';
import ReportViewer from '../components/ReportViewer';
import './ReportsManagement.css';

const ReportsManagement = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('reports');
  const [reports, setReports] = useState([]);
  const [dashboardStats, setDashboardStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({
    reportType: 'employee',
    startDate: '',
    endDate: '',
    filters: {}
  });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [showReportViewer, setShowReportViewer] = useState(false);
  const [selectedReport, setSelectedReport] = useState(null);

  useEffect(() => {
    if (activeTab === 'reports') fetchReports();
    if (activeTab === 'dashboard') fetchDashboardStats();
  }, [activeTab]);

  const fetchReports = async () => {
    try {
      setLoading(true);
      const response = await reportsService.getReports();
      if (response.data.success) {
        setReports(response.data.data.reports || []);
      }
    } catch (err) {
      setError('Failed to fetch reports');
    } finally {
      setLoading(false);
    }
  };

  const fetchDashboardStats = async () => {
    try {
      setLoading(true);
      const response = await reportsService.getDashboardStatistics();
      if (response.data.success) {
        setDashboardStats(response.data.data);
      }
    } catch (err) {
      setError('Failed to fetch dashboard statistics');
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value
    });
  };

  const handleDownloadPDF = (report) => {
    const reportData = {
      title: report.title || 'HRMS Report',
      subtitle: report.type || 'Generated Report',
      generatedBy: user?.name || 'HRMS System',
      fileName: `${report.title || 'Report'}_${new Date().toLocaleDateString()}.pdf`,
      summary: report.summary || {},
      data: report.data || []
    };
    
    pdfService.generateGeneralReportPDF(reportData);
  };

  const handleViewReport = (report) => {
    setSelectedReport({
      title: report.name || 'Report',
      subtitle: report.type || 'Generated Report',
      generatedBy: user?.name || 'HRMS System',
      summary: report.summary || {},
      data: report.data || []
    });
    setShowReportViewer(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    try {
      let response;
      switch (formData.reportType) {
        case 'employee':
          response = await reportsService.generateEmployeeReport(formData);
          break;
        case 'attendance':
          response = await reportsService.generateAttendanceReport(formData);
          break;
        case 'leave':
          response = await reportsService.generateLeaveReport(formData);
          break;
        case 'payroll':
          response = await reportsService.generatePayrollReport(formData);
          break;
        case 'performance':
          response = await reportsService.generatePerformanceReport(formData);
          break;
        case 'training':
          response = await reportsService.generateTrainingReport(formData);
          break;
        case 'recruitment':
          response = await reportsService.generateRecruitmentReport(formData);
          break;
        default:
          throw new Error('Invalid report type');
      }

      if (response.data.success) {
        setSuccess('Report generated successfully');
        setShowModal(false);
        resetForm();
        fetchReports();
        setTimeout(() => setSuccess(''), 3000);
      }
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to generate report');
    }
  };

  const resetForm = () => {
    setFormData({
      reportType: 'employee',
      startDate: '',
      endDate: '',
      filters: {}
    });
  };

  const openModal = () => {
    resetForm();
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    resetForm();
  };

  const handleExport = async (reportId) => {
    try {
      await reportsService.exportReport(reportId);
      setSuccess('Report exported successfully');
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError('Failed to export report');
    }
  };

  const getReportTypeIcon = (type) => {
    switch (type) {
      case 'employee': return 'fas fa-user-tie';
      case 'attendance': return 'fas fa-calendar-check';
      case 'leave': return 'fas fa-calendar-alt';
      case 'payroll': return 'fas fa-money-bill-wave';
      case 'performance': return 'fas fa-chart-bar';
      case 'training': return 'fas fa-graduation-cap';
      case 'recruitment': return 'fas fa-user-plus';
      default: return 'fas fa-file-alt';
    }
  };

  const getReportTypeColor = (type) => {
    switch (type) {
      case 'employee': return '#4a90e2';
      case 'attendance': return '#28a745';
      case 'leave': return '#f39c12';
      case 'payroll': return '#9b59b6';
      case 'performance': return '#e74c3c';
      case 'training': return '#17a2b8';
      case 'recruitment': return '#6c757d';
      default: return '#6c757d';
    }
  };

  const stats = {
    totalReports: reports.length,
    employeeReports: reports.filter(r => r.type === 'employee').length,
    attendanceReports: reports.filter(r => r.type === 'attendance').length,
    payrollReports: reports.filter(r => r.type === 'payroll').length
  };

  return (
    <div className="reports-management">
      <Link to="/super-admin" className="back-btn">
        <i className="fas fa-arrow-left"></i>
        Back to Dashboard
      </Link>
      
      <div className="page-header">
        <div className="header-content">
          <h1>
            <i className="fas fa-file-alt"></i>
            Reports Management
          </h1>
          <p>Generate and manage HR reports</p>
        </div>
        {(user?.role === 'super_admin' || user?.role === 'hr_manager') && (
          <button className="btn-primary" onClick={openModal}>
            <i className="fas fa-plus"></i>
            Generate Report
          </button>
        )}
      </div>

      {/* Statistics Cards */}
      <div className="stats-grid">
        <div className="stat-card blue">
          <div className="stat-icon">
            <i className="fas fa-file-alt"></i>
          </div>
          <div className="stat-info">
            <h3>{stats.totalReports}</h3>
            <p>Total Reports</p>
          </div>
        </div>
        <div className="stat-card green">
          <div className="stat-icon">
            <i className="fas fa-user-tie"></i>
          </div>
          <div className="stat-info">
            <h3>{stats.employeeReports}</h3>
            <p>Employee Reports</p>
          </div>
        </div>
        <div className="stat-card purple">
          <div className="stat-icon">
            <i className="fas fa-calendar-check"></i>
          </div>
          <div className="stat-info">
            <h3>{stats.attendanceReports}</h3>
            <p>Attendance Reports</p>
          </div>
        </div>
        <div className="stat-card orange">
          <div className="stat-icon">
            <i className="fas fa-money-bill-wave"></i>
          </div>
          <div className="stat-info">
            <h3>{stats.payrollReports}</h3>
            <p>Payroll Reports</p>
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

      {/* Tabs */}
      <div className="tabs">
        <button 
          className={`tab ${activeTab === 'reports' ? 'active' : ''}`}
          onClick={() => setActiveTab('reports')}
        >
          <i className="fas fa-file-alt"></i>
          Reports
        </button>
        <button 
          className={`tab ${activeTab === 'dashboard' ? 'active' : ''}`}
          onClick={() => setActiveTab('dashboard')}
        >
          <i className="fas fa-chart-line"></i>
          Dashboard Statistics
        </button>
      </div>

      {loading ? (
        <div className="loading">
          <i className="fas fa-spinner fa-spin"></i>
          Loading...
        </div>
      ) : (
        <div className="content-area">
          {activeTab === 'reports' && (
            <div className="reports-grid">
              {reports.length === 0 ? (
                <div className="empty-state">
                  <i className="fas fa-file-alt"></i>
                  <h3>No Reports Found</h3>
                  <p>Generate reports to view HR analytics</p>
                </div>
              ) : (
                reports.map((report) => (
                  <div key={report._id} className="report-card">
                    <div className="card-header">
                      <div className="report-icon" style={{ background: getReportTypeColor(report.type) }}>
                        <i className={getReportTypeIcon(report.type)}></i>
                      </div>
                      <div className="report-info">
                        <h3>{report.name}</h3>
                        <span className="report-type">{report.type}</span>
                      </div>
                      <div className="report-actions">
                        <button 
                          className="btn-action"
                          onClick={() => handleViewReport(report)}
                        >
                          <i className="fas fa-eye"></i>
                        </button>
                        <button 
                          className="btn-action"
                          onClick={() => handleExport(report._id)}
                        >
                          <i className="fas fa-download"></i>
                        </button>
                        <button 
                          className="btn-action"
                          onClick={() => handleDownloadPDF(report)}
                        >
                          <i className="fas fa-file-pdf"></i>
                        </button>
                      </div>
                    </div>
                    <div className="card-body">
                      <div className="info-row">
                        <i className="fas fa-calendar"></i>
                        <span>Generated: {new Date(report.generatedAt).toLocaleDateString()}</span>
                      </div>
                      <div className="info-row">
                        <i className="fas fa-user"></i>
                        <span>Generated by: {report.generatedBy?.name || 'Unknown'}</span>
                      </div>
                      {report.description && (
                        <div className="description-text">
                          <i className="fas fa-info-circle"></i>
                          <span>{report.description}</span>
                        </div>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {activeTab === 'dashboard' && (
            <div className="dashboard-stats">
              {dashboardStats ? (
                <div className="stats-container">
                  <div className="stat-section">
                    <h3>Employee Statistics</h3>
                    <div className="stat-row">
                      <span>Total Employees:</span>
                      <strong>{dashboardStats.employeeStats?.total || 0}</strong>
                    </div>
                    <div className="stat-row">
                      <span>Active Employees:</span>
                      <strong>{dashboardStats.employeeStats?.active || 0}</strong>
                    </div>
                    <div className="stat-row">
                      <span>New Hires (This Month):</span>
                      <strong>{dashboardStats.employeeStats?.newHires || 0}</strong>
                    </div>
                  </div>

                  <div className="stat-section">
                    <h3>Attendance Statistics</h3>
                    <div className="stat-row">
                      <span>Present Today:</span>
                      <strong>{dashboardStats.attendanceStats?.present || 0}</strong>
                    </div>
                    <div className="stat-row">
                      <span>Absent Today:</span>
                      <strong>{dashboardStats.attendanceStats?.absent || 0}</strong>
                    </div>
                    <div className="stat-row">
                      <span>Late Today:</span>
                      <strong>{dashboardStats.attendanceStats?.late || 0}</strong>
                    </div>
                  </div>

                  <div className="stat-section">
                    <h3>Leave Statistics</h3>
                    <div className="stat-row">
                      <span>Pending Requests:</span>
                      <strong>{dashboardStats.leaveStats?.pending || 0}</strong>
                    </div>
                    <div className="stat-row">
                      <span>Approved This Month:</span>
                      <strong>{dashboardStats.leaveStats?.approved || 0}</strong>
                    </div>
                    <div className="stat-row">
                      <span>Rejected This Month:</span>
                      <strong>{dashboardStats.leaveStats?.rejected || 0}</strong>
                    </div>
                  </div>

                  <div className="stat-section">
                    <h3>Payroll Statistics</h3>
                    <div className="stat-row">
                      <span>Total Payroll (This Month):</span>
                      <strong>${dashboardStats.payrollStats?.totalPayroll || 0}</strong>
                    </div>
                    <div className="stat-row">
                      <span>Pending Payments:</span>
                      <strong>{dashboardStats.payrollStats?.pending || 0}</strong>
                    </div>
                    <div className="stat-row">
                      <span>Completed Payments:</span>
                      <strong>{dashboardStats.payrollStats?.completed || 0}</strong>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="empty-state">
                  <i className="fas fa-chart-line"></i>
                  <h3>No Statistics Available</h3>
                  <p>Dashboard statistics will appear here</p>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={closeModal}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Generate Report</h2>
              <button className="btn-close" onClick={closeModal}>
                <i className="fas fa-times"></i>
              </button>
            </div>

            <form onSubmit={handleSubmit} className="modal-body">
              <div className="form-section">
                <div className="form-group">
                  <label>Report Type *</label>
                  <select name="reportType" value={formData.reportType} onChange={handleInputChange} required>
                    <option value="employee">Employee Report</option>
                    <option value="attendance">Attendance Report</option>
                    <option value="leave">Leave Report</option>
                    <option value="payroll">Payroll Report</option>
                    <option value="performance">Performance Report</option>
                    <option value="training">Training Report</option>
                    <option value="recruitment">Recruitment Report</option>
                  </select>
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label>Start Date</label>
                    <input
                      type="date"
                      name="startDate"
                      value={formData.startDate}
                      onChange={handleInputChange}
                    />
                  </div>
                  <div className="form-group">
                    <label>End Date</label>
                    <input
                      type="date"
                      name="endDate"
                      value={formData.endDate}
                      onChange={handleInputChange}
                    />
                  </div>
                </div>
                <div className="form-group">
                  <label>Report Name</label>
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleInputChange}
                    placeholder="Enter report name"
                  />
                </div>
                <div className="form-group">
                  <label>Description</label>
                  <textarea
                    name="description"
                    value={formData.description}
                    onChange={handleInputChange}
                    rows="3"
                    placeholder="Enter report description"
                  />
                </div>
              </div>

              <div className="modal-footer">
                <button type="button" className="btn-secondary" onClick={closeModal}>
                  Cancel
                </button>
                <button type="submit" className="btn-primary">
                  <i className="fas fa-file-export"></i>
                  Generate Report
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Report Viewer Modal */}
      {showReportViewer && selectedReport && (
        <ReportViewer 
          reportData={selectedReport}
          onClose={() => setShowReportViewer(false)}
        />
      )}
    </div>
  );
};

export default ReportsManagement;
