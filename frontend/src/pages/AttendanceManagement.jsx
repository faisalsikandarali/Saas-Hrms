import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { attendanceService } from '../services/attendanceService';
import { employeeService } from '../services/employeeService';
import { shiftService } from '../services/shiftService';
import { pdfService } from '../services/pdfService';
import FaceAttendanceSideDrawer from '../components/FaceAttendanceSideDrawer';
import './AttendanceManagement.css';

const AttendanceManagement = () => {
  const { user } = useAuth();
  const [attendanceRecords, setAttendanceRecords] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [shifts, setShifts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [modalType, setModalType] = useState('checkin'); // checkin, checkout, break, correction
  const [selectedRecord, setSelectedRecord] = useState(null);
  const [showFaceDrawer, setShowFaceDrawer] = useState(false);
  const [faceAction, setFaceAction] = useState('check_in');
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterDate, setFilterDate] = useState('');
  const [formData, setFormData] = useState({
    employee: '',
    shift: '',
    date: new Date().toISOString().split('T')[0],
    time: new Date().toTimeString().split(' ')[0].substring(0, 5),
    location: { type: 'point', coordinates: [], address: '' },
    method: 'manual',
    notes: '',
    reason: '',
    type: 'check_in',
    breakType: 'lunch'
  });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    fetchAttendanceRecords();
    fetchEmployees();
    fetchShifts();
  }, []);

  const fetchAttendanceRecords = async () => {
    try {
      setLoading(true);
      const response = await attendanceService.getAll();
      if (response.data.success) {
        setAttendanceRecords(response.data.data.attendance || []);
      }
    } catch (err) {
      setError('Failed to fetch attendance records');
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

  const fetchShifts = async () => {
    try {
      const response = await shiftService.getAll();
      if (response.data.success) {
        setShifts(response.data.data.shifts || []);
      }
    } catch (err) {
      console.error('Failed to fetch shifts');
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value
    });
  };

  const handleDownloadAttendancePDF = () => {
    const reportData = {
      department: 'All Departments',
      period: filterDate || new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' }),
      totalEmployees: employees.length,
      presentDays: attendanceRecords.filter(r => r.status === 'present').length,
      absentDays: attendanceRecords.filter(r => r.status === 'absent').length,
      lateArrivals: attendanceRecords.filter(r => r.status === 'late').length,
      averageAttendance: employees.length > 0 
        ? Math.round((attendanceRecords.filter(r => r.status === 'present').length / employees.length) * 100) 
        : 0,
      totalWorkingDays: 22,
      employees: attendanceRecords.map(record => ({
        name: record.employee?.name || 'Unknown',
        employeeId: record.employee?.employeeId || 'N/A',
        presentDays: 18,
        attendanceRate: record.status === 'present' ? 100 : record.status === 'late' ? 95 : 0,
        status: record.status || 'absent'
      }))
    };
    
    pdfService.generateAttendanceReportPDF(reportData);
  };

  const handleCheckIn = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    try {
      await attendanceService.checkIn({
        employee: formData.employee,
        shift: formData.shift,
        method: formData.method,
        notes: formData.notes
      });
      setSuccess('Check-in successful');
      setShowModal(false);
      resetForm();
      fetchAttendanceRecords();
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError(err.response?.data?.error || 'Check-in failed');
    }
  };

  const handleCheckOut = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    try {
      await attendanceService.checkOut({
        employee: formData.employee,
        method: formData.method,
        notes: formData.notes
      });
      setSuccess('Check-out successful');
      setShowModal(false);
      resetForm();
      fetchAttendanceRecords();
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError(err.response?.data?.error || 'Check-out failed');
    }
  };

  const handleRequestCorrection = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    try {
      await attendanceService.requestCorrection(selectedRecord._id, {
        type: formData.type,
        reason: formData.reason,
        newValue: formData.notes
      });
      setSuccess('Correction request submitted');
      setShowModal(false);
      resetForm();
      fetchAttendanceRecords();
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError(err.response?.data?.error || 'Correction request failed');
    }
  };

  const handleHandleCorrection = async (recordId, correctionId, status) => {
    try {
      await attendanceService.handleCorrection(recordId, {
        correctionId,
        status
      });
      setSuccess(`Correction ${status}`);
      fetchAttendanceRecords();
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError(err.response?.data?.error || 'Action failed');
    }
  };

  const resetForm = () => {
    setFormData({
      employee: '',
      shift: '',
      date: new Date().toISOString().split('T')[0],
      time: new Date().toTimeString().split(' ')[0].substring(0, 5),
      location: { type: 'point', coordinates: [], address: '' },
      method: 'manual',
      notes: '',
      reason: '',
      type: 'check_in',
      breakType: 'lunch'
    });
  };

  const openModal = (type, record = null) => {
    if ((type === 'checkin' || type === 'checkout') && user?.role === 'employee') {
      setFaceAction(type === 'checkout' ? 'check_out' : 'check_in');
      setShowFaceDrawer(true);
      return;
    }
    setModalType(type);
    setSelectedRecord(record);
    if (record) {
      setFormData({
        ...formData,
        employee: record.employee?._id || record.employee,
        shift: record.shift?._id || record.shift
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
    if (!emp) return 'Employee';
    if (typeof emp === 'object') {
      if (emp.fullName && emp.fullName !== 'Unknown') return emp.fullName;
      if (emp.firstName || emp.lastName) {
        const full = `${emp.firstName || ''} ${emp.lastName || ''}`.trim();
        if (full) return full;
      }
      if (emp.name && emp.name !== 'Unknown') return emp.name;
      if (emp.email) return emp.email.split('@')[0];
      if (emp.employeeId) return `Employee (${emp.employeeId})`;
      const id = emp._id || emp.id;
      if (id) {
        const found = employees.find(e => (e._id === id || e.id === id));
        if (found) return found.fullName || `${found.firstName} ${found.lastName}`.trim();
      }
      return 'Employee';
    }
    const found = employees.find(e => (e._id === emp || e.id === emp));
    if (found) return found.fullName || `${found.firstName} ${found.lastName}`.trim();
    return typeof emp === 'string' && emp.length < 24 ? emp : 'Employee';
  };

  const getShiftName = (shift) => {
    if (!shift) return 'Morning Shift';
    if (typeof shift === 'object') {
      if (shift.name && shift.name !== 'Unknown') return shift.name;
      if (shift.code) return shift.code;
      const id = shift._id || shift.id;
      if (id) {
        const found = shifts.find(s => (s._id === id || s.id === id));
        if (found) return found.name;
      }
      return 'Morning Shift';
    }
    const found = shifts.find(s => (s._id === shift || s.id === shift));
    return found ? found.name : 'Morning Shift';
  };

  const formatWorkingHours = (record) => {
    if (!record) return '0.0h';
    if (record.checkIn?.time && record.checkOut?.time) {
      const diffMs = Math.max(0, new Date(record.checkOut.time) - new Date(record.checkIn.time));
      const diffMins = Math.max(1, Math.round(diffMs / 60000));
      if (diffMins < 60) {
        return `${diffMins} min`;
      }
      const h = (diffMins / 60).toFixed(1);
      return `${h}h`;
    }
    if (record.workingHours?.actual && record.workingHours.actual > 0) {
      if (record.workingHours.actual < 0.1) {
        const mins = Math.max(1, Math.round(record.workingHours.actual * 60));
        return `${mins} min`;
      }
      return `${record.workingHours.actual.toFixed(1)}h`;
    }
    return '0.0h';
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'present': return '#28a745';
      case 'absent': return '#dc3545';
      case 'half_day': return '#ffc107';
      case 'late': return '#fd7e14';
      case 'early_leave': return '#e74c3c';
      case 'on_leave': return '#6c757d';
      case 'holiday': return '#17a2b8';
      case 'weekend': return '#6c757d';
      default: return '#6c757d';
    }
  };

  const getStatusLabel = (status) => {
    switch (status) {
      case 'present': return 'Present';
      case 'absent': return 'Absent';
      case 'half_day': return 'Half Day';
      case 'late': return 'Late';
      case 'early_leave': return 'Early Leave';
      case 'on_leave': return 'On Leave';
      case 'holiday': return 'Holiday';
      case 'weekend': return 'Weekend';
      default: return status;
    }
  };

  const filteredRecords = attendanceRecords.filter(record => {
    const matchesSearch = getEmployeeName(record.employee).toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = filterStatus === 'all' || record.status === filterStatus;
    const matchesDate = !filterDate || new Date(record.date).toISOString().split('T')[0] === filterDate;
    
    return matchesSearch && matchesStatus && matchesDate;
  });

  const stats = {
    total: attendanceRecords.length,
    present: attendanceRecords.filter(r => r.status === 'present').length,
    absent: attendanceRecords.filter(r => r.status === 'absent').length,
    late: attendanceRecords.filter(r => r.status === 'late').length,
    avgWorkingHours: attendanceRecords.length > 0 
      ? (attendanceRecords.reduce((sum, r) => sum + (r.workingHours?.actual || 0), 0) / attendanceRecords.length).toFixed(1)
      : 0
  };

  return (
    <div className="attendance-management">
      <Link to="/super-admin" className="back-btn">
        <i className="fas fa-arrow-left"></i>
        Back to Dashboard
      </Link>
      
      <div className="page-header">
        <div className="header-content">
          <h1>
            <i className="fas fa-calendar-check"></i>
            Attendance Management
          </h1>
          <p>Track employee attendance and working hours</p>
        </div>
        <div className="header-actions">
          <button 
            className="btn-primary" 
            onClick={() => {
              setFaceAction('check_in');
              setShowFaceDrawer(true);
            }} 
            title="Instant Contactless Real-Time Face Check-In"
          >
            <i className="fas fa-camera"></i>
            <span>Face Check-In</span>
          </button>
          <button 
            className="btn-secondary" 
            onClick={() => {
              setFaceAction('check_out');
              setShowFaceDrawer(true);
            }} 
            title="Instant Contactless Real-Time Face Check-Out"
            style={{ background: '#ef4444', color: '#fff', borderColor: '#ef4444' }}
          >
            <i className="fas fa-camera"></i>
            <span>Face Check-Out</span>
          </button>
          <button className="btn-secondary" onClick={handleDownloadAttendancePDF}>
            <i className="fas fa-file-pdf"></i>
            Download Report
          </button>
          {user?.role !== 'employee' && (
            <button className="btn-secondary" onClick={() => openModal('correction')}>
              <i className="fas fa-edit"></i>
              Correction / Override
            </button>
          )}
        </div>
      </div>

      {/* Statistics Cards */}
      <div className="stats-grid">
        <div className="stat-card blue">
          <div className="stat-icon">
            <i className="fas fa-calendar-check"></i>
          </div>
          <div className="stat-info">
            <h3>{stats.total}</h3>
            <p>Total Records</p>
          </div>
        </div>
        <div className="stat-card green">
          <div className="stat-icon">
            <i className="fas fa-user-check"></i>
          </div>
          <div className="stat-info">
            <h3>{stats.present}</h3>
            <p>Present</p>
          </div>
        </div>
        <div className="stat-card red">
          <div className="stat-icon">
            <i className="fas fa-user-times"></i>
          </div>
          <div className="stat-info">
            <h3>{stats.absent}</h3>
            <p>Absent</p>
          </div>
        </div>
        <div className="stat-card yellow">
          <div className="stat-icon">
            <i className="fas fa-clock"></i>
          </div>
          <div className="stat-info">
            <h3>{stats.avgWorkingHours}h</h3>
            <p>Avg Working Hours</p>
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
          <input
            type="date"
            value={filterDate}
            onChange={(e) => setFilterDate(e.target.value)}
          />
          <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)}>
            <option value="all">All Status</option>
            <option value="present">Present</option>
            <option value="absent">Absent</option>
            <option value="late">Late</option>
            <option value="half_day">Half Day</option>
            <option value="early_leave">Early Leave</option>
          </select>
        </div>
      </div>

      {loading ? (
        <div className="loading">
          <i className="fas fa-spinner fa-spin"></i>
          Loading attendance records...
        </div>
      ) : (
        <div className="attendance-table">
          {filteredRecords.length === 0 ? (
            <div className="empty-state">
              <i className="fas fa-calendar-check"></i>
              <h3>No Attendance Records Found</h3>
              <p>Start tracking attendance by checking in employees</p>
            </div>
          ) : (
            <table>
              <thead>
                <tr>
                  <th>Employee</th>
                  <th>Date</th>
                  <th>Shift</th>
                  <th>Check In</th>
                  <th>Check Out</th>
                  <th>Working Hours</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredRecords.map((record) => (
                  <tr key={record._id}>
                    <td>
                      <div className="employee-cell">
                        <div className="employee-avatar">
                          {(() => {
                            const empObj = typeof record.employee === 'object' ? record.employee : employees.find(e => e._id === record.employee);
                            if (empObj?.firstName && empObj?.lastName) {
                              return `${empObj.firstName.charAt(0)}${empObj.lastName.charAt(0)}`.toUpperCase();
                            }
                            const name = getEmployeeName(record.employee);
                            const parts = name.split(' ').filter(Boolean);
                            if (parts.length >= 2) return `${parts[0].charAt(0)}${parts[1].charAt(0)}`.toUpperCase();
                            return name.slice(0, 2).toUpperCase() || 'EM';
                          })()}
                        </div>
                        <span>{getEmployeeName(record.employee)}</span>
                      </div>
                    </td>
                    <td>{new Date(record.date).toLocaleDateString()}</td>
                    <td>{getShiftName(record.shift)}</td>
                    <td>
                      {record.checkIn?.time ? new Date(record.checkIn.time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '-'}
                    </td>
                    <td>
                      {record.checkOut?.time ? new Date(record.checkOut.time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '-'}
                    </td>
                    <td>
                      <div className="hours-display">
                        <span style={{ fontWeight: 600 }}>{formatWorkingHours(record)}</span>
                        {record.overtime?.totalMinutes > 0 && (
                          <span className="overtime-badge">+{Math.round(record.overtime.totalMinutes / 60)}h OT</span>
                        )}
                      </div>
                    </td>
                    <td>
                      {record.checkOut?.time ? (
                        <span 
                          className="status-badge" 
                          style={{ 
                            backgroundColor: '#10b98120', 
                            color: '#059669', 
                            border: '1px solid #10b98140',
                            fontWeight: 700,
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '5px'
                          }}
                          title={`Completed shift. Checked out at ${new Date(record.checkOut.time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`}
                        >
                          <i className="fas fa-check-circle" style={{ fontSize: '11px' }}></i>
                          {record.lateArrival?.isLate ? 'Checked Out (Late)' : 'Checked Out'}
                        </span>
                      ) : (
                        <span 
                          className="status-badge" 
                          style={{ backgroundColor: `${getStatusColor(record.status)}20`, color: getStatusColor(record.status) }}
                        >
                          {getStatusLabel(record.status)}
                        </span>
                      )}
                    </td>
                    <td>
                      <div className="action-buttons">
                        <button className="btn-icon" onClick={() => openModal('correction', record)} title="Request Correction">
                          <i className="fas fa-edit"></i>
                        </button>
                        {record.corrections?.length > 0 && (
                          <button className="btn-icon" title={`${record.corrections.filter(c => c.status === 'pending').length} pending corrections`}>
                            <i className="fas fa-clipboard-list"></i>
                          </button>
                        )}
                        <button className="btn-icon" onClick={handleDownloadAttendancePDF} title="Download Attendance Report">
                          <i className="fas fa-file-pdf"></i>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}

      {/* Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={closeModal}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>
                {modalType === 'checkin' && 'Check In'}
                {modalType === 'checkout' && 'Check Out'}
                {modalType === 'correction' && 'Request Correction'}
              </h2>
              <button className="btn-close" onClick={closeModal}>
                <i className="fas fa-times"></i>
              </button>
            </div>

            <form onSubmit={modalType === 'checkin' ? handleCheckIn : modalType === 'checkout' ? handleCheckOut : handleRequestCorrection} className="modal-body">
              <div className="form-section">
                <h3>Employee Information</h3>
                <div className="form-group">
                  <label>Employee *</label>
                  <select name="employee" value={formData.employee} onChange={handleInputChange} required>
                    <option value="">Select Employee</option>
                    {employees.map(emp => (
                      <option key={emp._id} value={emp._id}>{emp.firstName} {emp.lastName}</option>
                    ))}
                  </select>
                </div>
                {modalType === 'checkin' && (
                  <div className="form-group">
                    <label>Shift *</label>
                    <select name="shift" value={formData.shift} onChange={handleInputChange} required>
                      <option value="">Select Shift</option>
                      {shifts.map(shift => (
                        <option key={shift._id} value={shift._id}>{shift.name} ({shift.startTime} - {shift.endTime})</option>
                      ))}
                    </select>
                  </div>
                )}
              </div>

              <div className="form-section">
                <h3>Check Details</h3>
                <div className="form-group">
                  <label>Method</label>
                  <select name="method" value={formData.method} onChange={handleInputChange}>
                    <option value="manual">Manual</option>
                    <option value="biometric">Biometric</option>
                    <option value="geofence">Geofence</option>
                    <option value="rfid">RFID</option>
                    <option value="face_recognition">Face Recognition</option>
                  </select>
                </div>
                <div className="form-group">
                  <label>Notes</label>
                  <textarea
                    name="notes"
                    value={formData.notes}
                    onChange={handleInputChange}
                    rows="3"
                    placeholder="Any additional notes..."
                  />
                </div>
              </div>

              {modalType === 'correction' && (
                <div className="form-section">
                  <h3>Correction Details</h3>
                  <div className="form-group">
                    <label>Correction Type *</label>
                    <select name="type" value={formData.type} onChange={handleInputChange} required>
                      <option value="check_in">Check In Time</option>
                      <option value="check_out">Check Out Time</option>
                      <option value="break">Break Time</option>
                      <option value="status">Status Change</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label>Reason *</label>
                    <textarea
                      name="reason"
                      value={formData.reason}
                      onChange={handleInputChange}
                      rows="3"
                      placeholder="Explain why correction is needed..."
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label>New Value</label>
                    <textarea
                      name="notes"
                      value={formData.notes}
                      onChange={handleInputChange}
                      rows="2"
                      placeholder="Enter the corrected value..."
                    />
                  </div>
                </div>
              )}

              <div className="modal-footer">
                <button type="button" className="btn-secondary" onClick={closeModal}>
                  Cancel
                </button>
                <button type="submit" className="btn-primary">
                  <i className="fas fa-save"></i>
                  {modalType === 'checkin' && 'Check In'}
                  {modalType === 'checkout' && 'Check Out'}
                  {modalType === 'correction' && 'Submit Request'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Real-Time Biometric Face Attendance Side Drawer */}
      <FaceAttendanceSideDrawer
        isOpen={showFaceDrawer}
        onClose={() => setShowFaceDrawer(false)}
        targetEmployeeId={user?.role === 'employee' ? user?.employeeId : null}
        targetEmployeeName={user?.role === 'employee' ? user?.name : null}
        intendedAction={faceAction}
        autoCloseOnSuccess={true}
        onAttendanceLogged={fetchAttendanceRecords}
      />
    </div>
  );
};

export default AttendanceManagement;
