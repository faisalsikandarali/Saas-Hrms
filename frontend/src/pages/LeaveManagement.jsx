import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { leaveService } from '../services/leaveService';
import { employeeService } from '../services/employeeService';
import UserAvatar from '../components/UserAvatar';
import './LeaveManagement.css';

const LeaveManagement = () => {
  const { user } = useAuth();
  const [leaveRequests, setLeaveRequests] = useState([]);
  const [leaveTypes, setLeaveTypes] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [modalType, setModalType] = useState('request'); // request, type
  const [editingRequest, setEditingRequest] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterType, setFilterType] = useState('all');
  const [formData, setFormData] = useState({
    employee: '',
    leaveType: '',
    startDate: '',
    endDate: '',
    reason: '',
    totalDays: 1,
    attachments: []
  });
  const [typeFormData, setTypeFormData] = useState({
    name: '',
    code: '',
    description: '',
    daysPerYear: 0,
    paid: true,
    requiresApproval: true,
    carryForward: false,
    maxCarryForwardDays: 0
  });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    fetchLeaveRequests();
    fetchLeaveTypes();
    fetchEmployees();
  }, []);

  const fetchLeaveRequests = async () => {
    try {
      setLoading(true);
      const response = await leaveService.getLeaveRequests();
      if (response.data.success) {
        setLeaveRequests(response.data.data.leaves || []);
      }
    } catch (err) {
      setError('Failed to fetch leave requests');
    } finally {
      setLoading(false);
    }
  };

  const fetchLeaveTypes = async () => {
    try {
      const response = await leaveService.getAllLeaveTypes();
      if (response.data.success) {
        setLeaveTypes(response.data.data.leaveTypes || []);
      }
    } catch (err) {
      console.error('Failed to fetch leave types');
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
    const { name, value, type } = e.target;
    
    if (type === 'number') {
      setFormData({
        ...formData,
        [name]: parseFloat(value) || 0
      });
    } else {
      setFormData({
        ...formData,
        [name]: value
      });
    }
  };

  const handleTypeInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    
    if (type === 'checkbox') {
      setTypeFormData({
        ...typeFormData,
        [name]: checked
      });
    } else if (type === 'number') {
      setTypeFormData({
        ...typeFormData,
        [name]: parseFloat(value) || 0
      });
    } else {
      setTypeFormData({
        ...typeFormData,
        [name]: value
      });
    }
  };

  const calculateDays = () => {
    if (formData.startDate && formData.endDate) {
      const start = new Date(formData.startDate);
      const end = new Date(formData.endDate);
      const diffTime = Math.abs(end - start);
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
      setFormData({ ...formData, totalDays: diffDays });
    }
  };

  useEffect(() => {
    calculateDays();
  }, [formData.startDate, formData.endDate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    try {
      const payload = {
        ...formData,
        employeeId: formData.employee,
        leaveTypeId: formData.leaveType
      };
      await leaveService.createLeaveRequest(payload);
      setSuccess('Leave request submitted successfully');
      setShowModal(false);
      resetForm();
      fetchLeaveRequests();
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError(err.response?.data?.error || 'Request failed');
    }
  };

  const handleTypeSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    try {
      const payload = {
        name: typeFormData.name,
        code: typeFormData.code,
        description: typeFormData.description,
        annualLimit: Number(typeFormData.daysPerYear),
        daysPerYear: Number(typeFormData.daysPerYear),
        isPaid: Boolean(typeFormData.paid),
        paid: Boolean(typeFormData.paid),
        requiresApproval: Boolean(typeFormData.requiresApproval),
        carryForward: {
          enabled: Boolean(typeFormData.carryForward),
          maxDays: Number(typeFormData.maxCarryForwardDays || 0)
        }
      };
      await leaveService.createLeaveType(payload);
      setSuccess('Leave type created successfully');
      setShowModal(false);
      resetTypeForm();
      fetchLeaveTypes();
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError(err.response?.data?.error || 'Creation failed');
    }
  };

  const handleApproval = async (id, status) => {
    try {
      await leaveService.handleLeaveApproval(id, { status });
      setSuccess(`Leave request ${status}`);
      fetchLeaveRequests();
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError(err.response?.data?.error || 'Action failed');
    }
  };

  const handleCancel = async (id) => {
    if (!window.confirm('Are you sure you want to cancel this leave request?')) return;

    try {
      await leaveService.cancelLeave(id);
      setSuccess('Leave request cancelled');
      fetchLeaveRequests();
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError(err.response?.data?.error || 'Cancel failed');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this leave record?')) return;

    try {
      await leaveService.deleteLeave(id);
      setSuccess('Leave record deleted successfully');
      fetchLeaveRequests();
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError(err.response?.data?.error || 'Delete failed');
    }
  };

  const resetForm = () => {
    setFormData({
      employee: '',
      leaveType: '',
      startDate: '',
      endDate: '',
      reason: '',
      totalDays: 1,
      attachments: []
    });
  };

  const resetTypeForm = () => {
    setTypeFormData({
      name: '',
      code: '',
      description: '',
      daysPerYear: 0,
      paid: true,
      requiresApproval: true,
      carryForward: false,
      maxCarryForwardDays: 0
    });
  };

  const openModal = (type) => {
    setModalType(type);
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    resetForm();
    resetTypeForm();
  };

  const getEmployeeName = (emp) => {
    if (!emp) return 'Unknown';
    if (typeof emp === 'object') {
      return emp.fullName || `${emp.firstName || ''} ${emp.lastName || ''}`.trim() || emp.name || 'Unknown';
    }
    const found = employees.find(e => e._id === emp);
    return found ? (found.fullName || `${found.firstName} ${found.lastName}`.trim()) : 'Unknown';
  };

  const getLeaveTypeName = (type) => {
    if (!type) return 'Unknown';
    if (typeof type === 'object') {
      return type.name || 'Unknown';
    }
    const found = leaveTypes.find(t => t._id === type);
    return found ? found.name : 'Unknown';
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'approved': return '#28a745';
      case 'rejected': return '#dc3545';
      case 'pending': return '#ffc107';
      case 'cancelled': return '#6c757d';
      default: return '#6c757d';
    }
  };

  const filteredRequests = leaveRequests.filter(request => {
    const empName = getEmployeeName(request.employee).toLowerCase();
    const matchesSearch = empName.includes(searchTerm.toLowerCase());
    const matchesStatus = filterStatus === 'all' || request.status === filterStatus;
    const reqTypeId = typeof request.leaveType === 'object' ? request.leaveType?._id : request.leaveType;
    const matchesType = filterType === 'all' || reqTypeId === filterType;
    
    return matchesSearch && matchesStatus && matchesType;
  });

  const stats = {
    total: leaveRequests.length,
    pending: leaveRequests.filter(r => r.status === 'pending').length,
    approved: leaveRequests.filter(r => r.status === 'approved').length,
    rejected: leaveRequests.filter(r => r.status === 'rejected').length
  };

  return (
    <div className="leave-management">
      <div className="page-header">
        <div className="header-content">
          <h1>
            <i className="fas fa-calendar-alt"></i>
            Leave Management
          </h1>
          <p>Manage leave requests and leave types</p>
        </div>
        <div className="header-actions">
          <button className="btn-primary" onClick={() => openModal('request')}>
            <i className="fas fa-plus"></i>
            New Request
          </button>
          {(user?.role === 'super_admin' || user?.role === 'company_admin' || user?.role === 'hr_manager') && (
            <button className="btn-secondary" onClick={() => openModal('type')}>
              <i className="fas fa-tag"></i>
              Add Leave Type
            </button>
          )}
        </div>
      </div>

      {/* Statistics Cards */}
      <div className="stats-grid">
        <div className="stat-card blue">
          <div className="stat-icon">
            <i className="fas fa-calendar-alt"></i>
          </div>
          <div className="stat-info">
            <h3>{stats.total}</h3>
            <p>Total Requests</p>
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
            <h3>{stats.approved}</h3>
            <p>Approved</p>
          </div>
        </div>
        <div className="stat-card red">
          <div className="stat-icon">
            <i className="fas fa-times-circle"></i>
          </div>
          <div className="stat-info">
            <h3>{stats.rejected}</h3>
            <p>Rejected</p>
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
            <option value="pending">Pending</option>
            <option value="approved">Approved</option>
            <option value="rejected">Rejected</option>
            <option value="cancelled">Cancelled</option>
          </select>
          <select value={filterType} onChange={(e) => setFilterType(e.target.value)}>
            <option value="all">All Types</option>
            {leaveTypes.map(type => (
              <option key={type._id} value={type._id}>{type.name}</option>
            ))}
          </select>
        </div>
      </div>

      {loading ? (
        <div className="loading">
          <i className="fas fa-spinner fa-spin"></i>
          Loading leave requests...
        </div>
      ) : (
        <div className="leave-table">
          {filteredRequests.length === 0 ? (
            <div className="empty-state">
              <i className="fas fa-calendar-alt"></i>
              <h3>No Leave Requests Found</h3>
              <p>Create a new leave request to get started</p>
            </div>
          ) : (
            <table>
              <thead>
                <tr>
                  <th>Employee</th>
                  <th>Leave Type</th>
                  <th>Duration</th>
                  <th>Days</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredRequests.map((request) => {
                  const empData = (typeof request.employee === 'object' && request.employee?._id)
                    ? request.employee
                    : employees.find(e => e._id === (request.employee?._id || request.employee));
                  const empPhoto = empData?.profilePhoto || empData?.user?.avatar;
                  const empName = getEmployeeName(request.employee);

                  return (
                    <tr key={request._id}>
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
                      <td>{getLeaveTypeName(request.leaveType)}</td>
                      <td>
                        <div className="duration-cell">
                          <div>{new Date(request.startDate).toLocaleDateString()}</div>
                          <div className="to">to</div>
                          <div>{new Date(request.endDate).toLocaleDateString()}</div>
                        </div>
                      </td>
                      <td>{request.totalDays} day(s)</td>
                      <td>
                        <span 
                          className="status-badge" 
                          style={{ backgroundColor: `${getStatusColor(request.status)}20`, color: getStatusColor(request.status) }}
                        >
                          {request.status}
                        </span>
                      </td>
                      <td>
                        <div className="action-buttons">
                          {request.status === 'pending' && ['super_admin', 'company_admin', 'hr_manager', 'dept_manager'].includes(user?.role) && (
                            <>
                              <button className="btn-icon btn-success" onClick={() => handleApproval(request._id, 'approved')} title="Approve">
                                <i className="fas fa-check"></i>
                              </button>
                              <button className="btn-icon btn-danger" onClick={() => handleApproval(request._id, 'rejected')} title="Reject">
                                <i className="fas fa-times"></i>
                              </button>
                            </>
                          )}
                          {request.status === 'pending' && (
                            <button className="btn-icon" onClick={() => handleCancel(request._id)} title="Cancel">
                              <i className="fas fa-ban"></i>
                            </button>
                          )}
                          {['super_admin', 'company_admin'].includes(user?.role) && (
                            <button className="btn-icon btn-danger" onClick={() => handleDelete(request._id)} title="Delete">
                              <i className="fas fa-trash"></i>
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
      {showModal && (
        <div className="modal-overlay" onClick={closeModal}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>
                {modalType === 'request' && 'New Leave Request'}
                {modalType === 'type' && 'Add Leave Type'}
              </h2>
              <button className="btn-close" onClick={closeModal}>
                <i className="fas fa-times"></i>
              </button>
            </div>

            {modalType === 'request' ? (
              <form onSubmit={handleSubmit} className="modal-body">
                <div className="form-section">
                  <h3>Leave Details</h3>
                  <div className="form-group">
                    <label>Employee *</label>
                    <select name="employee" value={formData.employee} onChange={handleInputChange} required>
                      <option value="">Select Employee</option>
                      {employees.map(emp => (
                        <option key={emp._id} value={emp._id}>{emp.fullName || `${emp.firstName} ${emp.lastName}`}</option>
                      ))}
                    </select>
                  </div>
                  <div className="form-group">
                    <label>Leave Type *</label>
                    <select name="leaveType" value={formData.leaveType} onChange={handleInputChange} required>
                      <option value="">Select Leave Type</option>
                      {leaveTypes.map(type => (
                        <option key={type._id} value={type._id}>{type.name} ({type.annualLimit ?? type.daysPerYear ?? 0} days/year)</option>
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
                    <label>Total Days</label>
                    <input
                      type="number"
                      name="totalDays"
                      value={formData.totalDays}
                      onChange={handleInputChange}
                      readOnly
                    />
                  </div>
                  <div className="form-group">
                    <label>Reason *</label>
                    <textarea
                      name="reason"
                      value={formData.reason}
                      onChange={handleInputChange}
                      rows="3"
                      placeholder="Explain the reason for leave..."
                      required
                    />
                  </div>
                </div>

                <div className="modal-footer">
                  <button type="button" className="btn-secondary" onClick={closeModal}>
                    Cancel
                  </button>
                  <button type="submit" className="btn-primary">
                    <i className="fas fa-paper-plane"></i>
                    Submit Request
                  </button>
                </div>
              </form>
            ) : (
              <form onSubmit={handleTypeSubmit} className="modal-body">
                <div className="form-section">
                  <h3>Leave Type Details</h3>
                  <div className="form-row">
                    <div className="form-group">
                      <label>Name *</label>
                      <input
                        type="text"
                        name="name"
                        value={typeFormData.name}
                        onChange={handleTypeInputChange}
                        required
                        placeholder="e.g., Annual Leave"
                      />
                    </div>
                    <div className="form-group">
                      <label>Code *</label>
                      <input
                        type="text"
                        name="code"
                        value={typeFormData.code}
                        onChange={handleTypeInputChange}
                        required
                        placeholder="e.g., AL"
                        style={{ textTransform: 'uppercase' }}
                      />
                    </div>
                  </div>
                  <div className="form-group">
                    <label>Description</label>
                    <textarea
                      name="description"
                      value={typeFormData.description}
                      onChange={handleTypeInputChange}
                      rows="3"
                      placeholder="Brief description of this leave type"
                    />
                  </div>
                  <div className="form-row">
                    <div className="form-group">
                      <label>Days Per Year *</label>
                      <input
                        type="number"
                        name="daysPerYear"
                        value={typeFormData.daysPerYear}
                        onChange={handleTypeInputChange}
                        required
                        min="0"
                      />
                    </div>
                    <div className="form-group">
                      <label>Max Carry Forward Days</label>
                      <input
                        type="number"
                        name="maxCarryForwardDays"
                        value={typeFormData.maxCarryForwardDays}
                        onChange={handleTypeInputChange}
                        min="0"
                      />
                    </div>
                  </div>
                  <div className="checkbox-group">
                    <label>
                      <input
                        type="checkbox"
                        name="paid"
                        checked={typeFormData.paid}
                        onChange={handleTypeInputChange}
                      />
                      Paid Leave
                    </label>
                    <label>
                      <input
                        type="checkbox"
                        name="requiresApproval"
                        checked={typeFormData.requiresApproval}
                        onChange={handleTypeInputChange}
                      />
                      Requires Approval
                    </label>
                    <label>
                      <input
                        type="checkbox"
                        name="carryForward"
                        checked={typeFormData.carryForward}
                        onChange={handleTypeInputChange}
                      />
                      Allow Carry Forward
                    </label>
                  </div>
                </div>

                <div className="modal-footer">
                  <button type="button" className="btn-secondary" onClick={closeModal}>
                    Cancel
                  </button>
                  <button type="submit" className="btn-primary">
                    <i className="fas fa-save"></i>
                    Create Leave Type
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default LeaveManagement;
