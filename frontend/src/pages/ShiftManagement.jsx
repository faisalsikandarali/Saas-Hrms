import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { shiftService } from '../services/shiftService';
import { organizationService } from '../services/organizationService';
import { branchService } from '../services/branchService';
import './ShiftManagement.css';

const ShiftManagement = () => {
  const { user } = useAuth();
  const [shifts, setShifts] = useState([]);
  const [organizations, setOrganizations] = useState([]);
  const [branches, setBranches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingShift, setEditingShift] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState('all');
  const [filterStatus, setFilterStatus] = useState('all');
  const [formData, setFormData] = useState({
    name: '',
    code: '',
    description: '',
    organization: '',
    branch: '',
    startTime: '09:00',
    endTime: '18:00',
    workingHours: 8,
    gracePeriod: 15,
    breakDuration: 60,
    breakStart: '',
    breakEnd: '',
    shiftType: 'regular',
    workingDays: ['monday', 'tuesday', 'wednesday', 'thursday', 'friday'],
    overtimeRules: {
      enabled: true,
      afterHours: 8,
      rate: 1.5,
      maxDailyOvertime: 4,
      maxWeeklyOvertime: 20,
      doubleOvertimeAfter: 12,
      doubleOvertimeRate: 2.0
    },
    attendanceRules: {
      lateArrivalThreshold: 15,
      earlyDepartureThreshold: 15,
      halfDayThreshold: 180,
      absentThreshold: 240,
      markHalfDayOnLateArrival: false,
      markHalfDayOnEarlyDeparture: false
    },
    holidayOverride: 'regular',
    location: '',
    status: 'active'
  });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    fetchShifts();
    fetchOrganizations();
    fetchBranches();
  }, []);

  const fetchShifts = async () => {
    try {
      setLoading(true);
      const response = await shiftService.getAll();
      if (response.data.success) {
        setShifts(response.data.data.shifts || []);
      }
    } catch (err) {
      setError('Failed to fetch shifts');
    } finally {
      setLoading(false);
    }
  };

  const fetchOrganizations = async () => {
    try {
      const response = await organizationService.getAll();
      if (response.data.success) {
        setOrganizations(response.data.data.organizations || []);
      }
    } catch (err) {
      console.error('Failed to fetch organizations');
    }
  };

  const fetchBranches = async () => {
    try {
      const response = await branchService.getAll();
      if (response.data.success) {
        setBranches(response.data.data.branches || []);
      }
    } catch (err) {
      console.error('Failed to fetch branches');
    }
  };

  const handleInputChange = (e) => {
    const { name, value, type } = e.target;
    
    if (type === 'number') {
      if (name.includes('.')) {
        const [parent, child] = name.split('.');
        setFormData({
          ...formData,
          [parent]: {
            ...formData[parent],
            [child]: parseFloat(value) || 0
          }
        });
      } else {
        setFormData({
          ...formData,
          [name]: parseFloat(value) || 0
        });
      }
    } else if (type === 'checkbox') {
      if (name.includes('.')) {
        const [parent, child] = name.split('.');
        setFormData({
          ...formData,
          [parent]: {
            ...formData[parent],
            [child]: e.target.checked
          }
        });
      } else {
        setFormData({
          ...formData,
          [name]: e.target.checked
        });
      }
    } else if (name.includes('.')) {
      const [parent, child] = name.split('.');
      setFormData({
        ...formData,
        [parent]: {
          ...formData[parent],
          [child]: value
        }
      });
    } else {
      setFormData({
        ...formData,
        [name]: value
      });
    }
  };

  const handleWorkingDaysChange = (day) => {
    const newWorkingDays = formData.workingDays.includes(day)
      ? formData.workingDays.filter(d => d !== day)
      : [...formData.workingDays, day];
    
    setFormData({
      ...formData,
      workingDays: newWorkingDays
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    try {
      if (editingShift) {
        await shiftService.update(editingShift._id, formData);
        setSuccess('Shift updated successfully');
      } else {
        await shiftService.create(formData);
        setSuccess('Shift created successfully');
      }
      
      setShowModal(false);
      setEditingShift(null);
      resetForm();
      fetchShifts();
      
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError(err.response?.data?.error || 'Operation failed');
    }
  };

  const handleEdit = (shift) => {
    setEditingShift(shift);
    setFormData({
      name: shift.name || '',
      code: shift.code || '',
      description: shift.description || '',
      organization: shift.organization?._id || shift.organization || '',
      branch: shift.branch?._id || shift.branch || '',
      startTime: shift.startTime || '09:00',
      endTime: shift.endTime || '18:00',
      workingHours: shift.workingHours || 8,
      gracePeriod: shift.gracePeriod || 15,
      breakDuration: shift.breakDuration || 60,
      breakStart: shift.breakStart || '',
      breakEnd: shift.breakEnd || '',
      shiftType: shift.shiftType || 'regular',
      workingDays: shift.workingDays || ['monday', 'tuesday', 'wednesday', 'thursday', 'friday'],
      overtimeRules: {
        enabled: shift.overtimeRules?.enabled !== undefined ? shift.overtimeRules.enabled : true,
        afterHours: shift.overtimeRules?.afterHours || 8,
        rate: shift.overtimeRules?.rate || 1.5,
        maxDailyOvertime: shift.overtimeRules?.maxDailyOvertime || 4,
        maxWeeklyOvertime: shift.overtimeRules?.maxWeeklyOvertime || 20,
        doubleOvertimeAfter: shift.overtimeRules?.doubleOvertimeAfter || 12,
        doubleOvertimeRate: shift.overtimeRules?.doubleOvertimeRate || 2.0
      },
      attendanceRules: {
        lateArrivalThreshold: shift.attendanceRules?.lateArrivalThreshold || 15,
        earlyDepartureThreshold: shift.attendanceRules?.earlyDepartureThreshold || 15,
        halfDayThreshold: shift.attendanceRules?.halfDayThreshold || 180,
        absentThreshold: shift.attendanceRules?.absentThreshold || 240,
        markHalfDayOnLateArrival: shift.attendanceRules?.markHalfDayOnLateArrival || false,
        markHalfDayOnEarlyDeparture: shift.attendanceRules?.markHalfDayOnEarlyDeparture || false
      },
      holidayOverride: shift.holidayOverride || 'regular',
      location: shift.location || '',
      status: shift.status || 'active'
    });
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this shift?')) return;

    try {
      await shiftService.delete(id);
      setSuccess('Shift deleted successfully');
      fetchShifts();
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError(err.response?.data?.error || 'Delete failed');
    }
  };

  const handleToggleStatus = async (id) => {
    try {
      await shiftService.toggleStatus(id);
      setSuccess('Shift status updated');
      fetchShifts();
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError(err.response?.data?.error || 'Status update failed');
    }
  };

  const resetForm = () => {
    setFormData({
      name: '',
      code: '',
      description: '',
      organization: '',
      branch: '',
      startTime: '09:00',
      endTime: '18:00',
      workingHours: 8,
      gracePeriod: 15,
      breakDuration: 60,
      breakStart: '',
      breakEnd: '',
      shiftType: 'regular',
      workingDays: ['monday', 'tuesday', 'wednesday', 'thursday', 'friday'],
      overtimeRules: {
        enabled: true,
        afterHours: 8,
        rate: 1.5,
        maxDailyOvertime: 4,
        maxWeeklyOvertime: 20,
        doubleOvertimeAfter: 12,
        doubleOvertimeRate: 2.0
      },
      attendanceRules: {
        lateArrivalThreshold: 15,
        earlyDepartureThreshold: 15,
        halfDayThreshold: 180,
        absentThreshold: 240,
        markHalfDayOnLateArrival: false,
        markHalfDayOnEarlyDeparture: false
      },
      holidayOverride: 'regular',
      location: '',
      status: 'active'
    });
  };

  const openModal = () => {
    resetForm();
    setEditingShift(null);
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setEditingShift(null);
    resetForm();
  };

  const getOrganizationName = (orgId) => {
    const org = organizations.find(o => o._id === orgId);
    return org ? org.name : 'Unknown';
  };

  const getBranchName = (branchId) => {
    const branch = branches.find(b => b._id === branchId);
    return branch ? branch.name : 'All Branches';
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'active': return '#28a745';
      case 'inactive': return '#6c757d';
      case 'archived': return '#dc3545';
      default: return '#6c757d';
    }
  };

  const getShiftTypeColor = (type) => {
    switch (type) {
      case 'regular': return '#4a90e2';
      case 'night': return '#9b59b6';
      case 'rotational': return '#f39c12';
      case 'flexible': return '#27ae60';
      case 'on_call': return '#e74c3c';
      default: return '#6c757d';
    }
  };

  const getShiftTypeLabel = (type) => {
    switch (type) {
      case 'regular': return 'Regular';
      case 'night': return 'Night';
      case 'rotational': return 'Rotational';
      case 'flexible': return 'Flexible';
      case 'on_call': return 'On Call';
      default: return type;
    }
  };

  const filteredShifts = shifts.filter(shift => {
    const matchesSearch = shift.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         shift.code.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesType = filterType === 'all' || shift.shiftType === filterType;
    const matchesStatus = filterStatus === 'all' || shift.status === filterStatus;
    
    return matchesSearch && matchesType && matchesStatus;
  });

  const stats = {
    total: shifts.length,
    active: shifts.filter(s => s.status === 'active').length,
    nightShifts: shifts.filter(s => s.shiftType === 'night').length,
    totalEmployees: shifts.reduce((sum, s) => sum + (s.assignedEmployees?.length || 0), 0)
  };

  if (user?.role !== 'super_admin' && user?.role !== 'hr_manager') {
    return (
      <div className="access-denied">
        <i className="fas fa-lock"></i>
        <h2>Access Denied</h2>
        <p>You don't have permission to access this page.</p>
      </div>
    );
  }

  return (
    <div className="shift-management">
      <Link to="/super-admin" className="back-btn">
        <i className="fas fa-arrow-left"></i>
        Back to Dashboard
      </Link>
      
      <div className="page-header">
        <div className="header-content">
          <h1>
            <i className="fas fa-clock"></i>
            Shift Management
          </h1>
          <p>Manage work shifts and schedules</p>
        </div>
        <button className="btn-primary" onClick={openModal}>
          <i className="fas fa-plus"></i>
          Add Shift
        </button>
      </div>

      {/* Statistics Cards */}
      <div className="stats-grid">
        <div className="stat-card blue">
          <div className="stat-icon">
            <i className="fas fa-clock"></i>
          </div>
          <div className="stat-info">
            <h3>{stats.total}</h3>
            <p>Total Shifts</p>
          </div>
        </div>
        <div className="stat-card green">
          <div className="stat-icon">
            <i className="fas fa-check-circle"></i>
          </div>
          <div className="stat-info">
            <h3>{stats.active}</h3>
            <p>Active Shifts</p>
          </div>
        </div>
        <div className="stat-card purple">
          <div className="stat-icon">
            <i className="fas fa-moon"></i>
          </div>
          <div className="stat-info">
            <h3>{stats.nightShifts}</h3>
            <p>Night Shifts</p>
          </div>
        </div>
        <div className="stat-card orange">
          <div className="stat-icon">
            <i className="fas fa-users"></i>
          </div>
          <div className="stat-info">
            <h3>{stats.totalEmployees}</h3>
            <p>Assigned Employees</p>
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
            placeholder="Search shifts..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <div className="filter-group">
          <select value={filterType} onChange={(e) => setFilterType(e.target.value)}>
            <option value="all">All Types</option>
            <option value="regular">Regular</option>
            <option value="night">Night</option>
            <option value="rotational">Rotational</option>
            <option value="flexible">Flexible</option>
            <option value="on_call">On Call</option>
          </select>
          <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)}>
            <option value="all">All Status</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
            <option value="archived">Archived</option>
          </select>
        </div>
      </div>

      {loading ? (
        <div className="loading">
          <i className="fas fa-spinner fa-spin"></i>
          Loading shifts...
        </div>
      ) : (
        <div className="shifts-grid">
          {filteredShifts.length === 0 ? (
            <div className="empty-state">
              <i className="fas fa-clock"></i>
              <h3>No Shifts Found</h3>
              <p>Create your first shift to get started</p>
              <button className="btn-primary" onClick={openModal}>
                <i className="fas fa-plus"></i>
                Create Shift
              </button>
            </div>
          ) : (
            filteredShifts.map((shift) => (
              <div key={shift._id} className="shift-card">
                <div className="card-header">
                  <div className="shift-icon" style={{ backgroundColor: `${getShiftTypeColor(shift.shiftType)}20` }}>
                    <i className="fas fa-clock"></i>
                  </div>
                  <div className="shift-info">
                    <h3>{shift.name}</h3>
                    <span className="shift-code">{shift.code}</span>
                  </div>
                  <div className="shift-status">
                    <span 
                      className="status-badge" 
                      style={{ backgroundColor: `${getStatusColor(shift.status)}20`, color: getStatusColor(shift.status) }}
                    >
                      {shift.status}
                    </span>
                  </div>
                </div>

                <div className="card-body">
                  <div className="info-row">
                    <i className="fas fa-building"></i>
                    <span>{getOrganizationName(shift.organization)}</span>
                  </div>
                  <div className="info-row">
                    <i className="fas fa-code-branch"></i>
                    <span>{getBranchName(shift.branch)}</span>
                  </div>
                  <div className="time-display">
                    <div className="time-start">
                      <i className="fas fa-play"></i>
                      <span>{shift.startTime}</span>
                    </div>
                    <div className="time-arrow">
                      <i className="fas fa-arrow-right"></i>
                    </div>
                    <div className="time-end">
                      <i className="fas fa-stop"></i>
                      <span>{shift.endTime}</span>
                    </div>
                  </div>
                  <div className="info-row">
                    <i className="fas fa-hourglass-half"></i>
                    <span>{shift.workingHours} hours</span>
                  </div>
                  <div className="info-row">
                    <i className="fas fa-layer-group"></i>
                    <span style={{ color: getShiftTypeColor(shift.shiftType) }}>
                      {getShiftTypeLabel(shift.shiftType)}
                    </span>
                  </div>
                  <div className="info-row">
                    <i className="fas fa-calendar-week"></i>
                    <span>{shift.workingDays?.length || 0} working days</span>
                  </div>
                  {shift.overtimeRules?.enabled && (
                    <div className="info-row">
                      <i className="fas fa-exclamation-circle"></i>
                      <span>Overtime after {shift.overtimeRules.afterHours}h</span>
                    </div>
                  )}
                  {shift.location && (
                    <div className="info-row">
                      <i className="fas fa-map-marker-alt"></i>
                      <span>{shift.location}</span>
                    </div>
                  )}
                  {shift.description && (
                    <div className="description-text">
                      <i className="fas fa-info-circle"></i>
                      <span>{shift.description}</span>
                    </div>
                  )}
                </div>

                <div className="card-footer">
                  <button className="btn-icon" onClick={() => handleEdit(shift)} title="Edit">
                    <i className="fas fa-edit"></i>
                  </button>
                  <button className="btn-icon" onClick={() => handleToggleStatus(shift._id)} title="Toggle Status">
                    <i className="fas fa-power-off"></i>
                  </button>
                  {user?.role === 'super_admin' && (
                    <button className="btn-icon btn-danger" onClick={() => handleDelete(shift._id)} title="Delete">
                      <i className="fas fa-trash"></i>
                    </button>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={closeModal}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>{editingShift ? 'Edit Shift' : 'Create Shift'}</h2>
              <button className="btn-close" onClick={closeModal}>
                <i className="fas fa-times"></i>
              </button>
            </div>

            <form onSubmit={handleSubmit} className="modal-body">
              <div className="form-section">
                <h3>Basic Information</h3>
                <div className="form-row">
                  <div className="form-group">
                    <label>Shift Name *</label>
                    <input
                      type="text"
                      name="name"
                      value={formData.name}
                      onChange={handleInputChange}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label>Shift Code *</label>
                    <input
                      type="text"
                      name="code"
                      value={formData.code}
                      onChange={handleInputChange}
                      required
                      placeholder="e.g., SHFT001"
                      style={{ textTransform: 'uppercase' }}
                    />
                  </div>
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label>Organization *</label>
                    <select name="organization" value={formData.organization} onChange={handleInputChange} required>
                      <option value="">Select Organization</option>
                      {organizations.map(org => (
                        <option key={org._id} value={org._id}>{org.name}</option>
                      ))}
                    </select>
                  </div>
                  <div className="form-group">
                    <label>Branch</label>
                    <select name="branch" value={formData.branch} onChange={handleInputChange}>
                      <option value="">All Branches</option>
                      {branches.filter(b => !formData.organization || b.organization === formData.organization).map(branch => (
                        <option key={branch._id} value={branch._id}>{branch.name}</option>
                      ))}
                    </select>
                  </div>
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label>Shift Type *</label>
                    <select name="shiftType" value={formData.shiftType} onChange={handleInputChange} required>
                      <option value="regular">Regular</option>
                      <option value="night">Night</option>
                      <option value="rotational">Rotational</option>
                      <option value="flexible">Flexible</option>
                      <option value="on_call">On Call</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label>Status</label>
                    <select name="status" value={formData.status} onChange={handleInputChange}>
                      <option value="active">Active</option>
                      <option value="inactive">Inactive</option>
                      <option value="archived">Archived</option>
                    </select>
                  </div>
                </div>
                <div className="form-group">
                  <label>Description</label>
                  <textarea
                    name="description"
                    value={formData.description}
                    onChange={handleInputChange}
                    rows="3"
                    placeholder="Brief description of the shift"
                  />
                </div>
              </div>

              <div className="form-section">
                <h3>Timing</h3>
                <div className="form-row">
                  <div className="form-group">
                    <label>Start Time *</label>
                    <input
                      type="time"
                      name="startTime"
                      value={formData.startTime}
                      onChange={handleInputChange}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label>End Time *</label>
                    <input
                      type="time"
                      name="endTime"
                      value={formData.endTime}
                      onChange={handleInputChange}
                      required
                    />
                  </div>
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label>Working Hours *</label>
                    <input
                      type="number"
                      name="workingHours"
                      value={formData.workingHours}
                      onChange={handleInputChange}
                      required
                      min="1"
                      max="24"
                    />
                  </div>
                  <div className="form-group">
                    <label>Grace Period (minutes)</label>
                    <input
                      type="number"
                      name="gracePeriod"
                      value={formData.gracePeriod}
                      onChange={handleInputChange}
                      min="0"
                      max="60"
                    />
                  </div>
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label>Break Duration (minutes)</label>
                    <input
                      type="number"
                      name="breakDuration"
                      value={formData.breakDuration}
                      onChange={handleInputChange}
                      min="0"
                    />
                  </div>
                  <div className="form-group">
                    <label>Location</label>
                    <input
                      type="text"
                      name="location"
                      value={formData.location}
                      onChange={handleInputChange}
                      placeholder="e.g., Main Office"
                    />
                  </div>
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label>Break Start Time</label>
                    <input
                      type="time"
                      name="breakStart"
                      value={formData.breakStart}
                      onChange={handleInputChange}
                    />
                  </div>
                  <div className="form-group">
                    <label>Break End Time</label>
                    <input
                      type="time"
                      name="breakEnd"
                      value={formData.breakEnd}
                      onChange={handleInputChange}
                    />
                  </div>
                </div>
              </div>

              <div className="form-section">
                <h3>Working Days</h3>
                <div className="working-days">
                  {['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'].map(day => (
                    <label key={day} className="day-checkbox">
                      <input
                        type="checkbox"
                        checked={formData.workingDays.includes(day)}
                        onChange={() => handleWorkingDaysChange(day)}
                      />
                      <span>{day.charAt(0).toUpperCase() + day.slice(1)}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div className="form-section">
                <h3>Overtime Rules</h3>
                <div className="form-group checkbox-group">
                  <label>
                    <input
                      type="checkbox"
                      name="overtimeRules.enabled"
                      checked={formData.overtimeRules.enabled}
                      onChange={handleInputChange}
                    />
                    Enable Overtime
                  </label>
                </div>
                {formData.overtimeRules.enabled && (
                  <>
                    <div className="form-row">
                      <div className="form-group">
                        <label>Overtime After (hours)</label>
                        <input
                          type="number"
                          name="overtimeRules.afterHours"
                          value={formData.overtimeRules.afterHours}
                          onChange={handleInputChange}
                          min="1"
                          max="12"
                        />
                      </div>
                      <div className="form-group">
                        <label>Overtime Rate</label>
                        <input
                          type="number"
                          name="overtimeRules.rate"
                          value={formData.overtimeRules.rate}
                          onChange={handleInputChange}
                          min="1"
                          max="3"
                          step="0.1"
                        />
                      </div>
                    </div>
                    <div className="form-row">
                      <div className="form-group">
                        <label>Max Daily Overtime (hours)</label>
                        <input
                          type="number"
                          name="overtimeRules.maxDailyOvertime"
                          value={formData.overtimeRules.maxDailyOvertime}
                          onChange={handleInputChange}
                          min="0"
                          max="8"
                        />
                      </div>
                      <div className="form-group">
                        <label>Max Weekly Overtime (hours)</label>
                        <input
                          type="number"
                          name="overtimeRules.maxWeeklyOvertime"
                          value={formData.overtimeRules.maxWeeklyOvertime}
                          onChange={handleInputChange}
                          min="0"
                          max="48"
                        />
                      </div>
                    </div>
                  </>
                )}
              </div>

              <div className="form-section">
                <h3>Attendance Rules</h3>
                <div className="form-row">
                  <div className="form-group">
                    <label>Late Arrival Threshold (minutes)</label>
                    <input
                      type="number"
                      name="attendanceRules.lateArrivalThreshold"
                      value={formData.attendanceRules.lateArrivalThreshold}
                      onChange={handleInputChange}
                      min="0"
                    />
                  </div>
                  <div className="form-group">
                    <label>Early Departure Threshold (minutes)</label>
                    <input
                      type="number"
                      name="attendanceRules.earlyDepartureThreshold"
                      value={formData.attendanceRules.earlyDepartureThreshold}
                      onChange={handleInputChange}
                      min="0"
                    />
                  </div>
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label>Half Day Threshold (minutes)</label>
                    <input
                      type="number"
                      name="attendanceRules.halfDayThreshold"
                      value={formData.attendanceRules.halfDayThreshold}
                      onChange={handleInputChange}
                      min="0"
                    />
                  </div>
                  <div className="form-group">
                    <label>Absent Threshold (minutes)</label>
                    <input
                      type="number"
                      name="attendanceRules.absentThreshold"
                      value={formData.attendanceRules.absentThreshold}
                      onChange={handleInputChange}
                      min="0"
                    />
                  </div>
                </div>
                <div className="form-group checkbox-group">
                  <label>
                    <input
                      type="checkbox"
                      name="attendanceRules.markHalfDayOnLateArrival"
                      checked={formData.attendanceRules.markHalfDayOnLateArrival}
                      onChange={handleInputChange}
                    />
                    Mark Half Day on Late Arrival
                  </label>
                </div>
                <div className="form-group checkbox-group">
                  <label>
                    <input
                      type="checkbox"
                      name="attendanceRules.markHalfDayOnEarlyDeparture"
                      checked={formData.attendanceRules.markHalfDayOnEarlyDeparture}
                      onChange={handleInputChange}
                    />
                    Mark Half Day on Early Departure
                  </label>
                </div>
              </div>

              <div className="form-section">
                <h3>Holiday Override</h3>
                <div className="form-group">
                  <select name="holidayOverride" value={formData.holidayOverride} onChange={handleInputChange}>
                    <option value="regular">Regular</option>
                    <option value="double_pay">Double Pay</option>
                    <option value="triple_pay">Triple Pay</option>
                    <option value="off">Off</option>
                  </select>
                </div>
              </div>

              <div className="modal-footer">
                <button type="button" className="btn-secondary" onClick={closeModal}>
                  Cancel
                </button>
                <button type="submit" className="btn-primary">
                  <i className="fas fa-save"></i>
                  {editingShift ? 'Update' : 'Create'} Shift
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default ShiftManagement;
