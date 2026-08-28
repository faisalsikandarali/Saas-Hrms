import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { employeeService } from '../services/employeeService';
import { organizationService } from '../services/organizationService';
import { branchService } from '../services/branchService';
import { departmentService } from '../services/departmentService';
import { teamService } from '../services/teamService';
import { designationService } from '../services/designationService';
import { leaveService } from '../services/leaveService';
import './EmployeeManagement.css';

const EmployeeManagement = () => {
  const { user } = useAuth();
  const [employees, setEmployees] = useState([]);
  const [organizations, setOrganizations] = useState([]);
  const [branches, setBranches] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [teams, setTeams] = useState([]);
  const [designations, setDesignations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingEmployee, setEditingEmployee] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterDepartment, setFilterDepartment] = useState('all');
  const [filterStatus, setFilterStatus] = useState('all');
  const [activeTab, setActiveTab] = useState('list');
  const [selectedEmployee, setSelectedEmployee] = useState(null);
  const [showSkillsModal, setShowSkillsModal] = useState(false);
  const [showCertificationModal, setShowCertificationModal] = useState(false);
  const [showPerformanceModal, setShowPerformanceModal] = useState(false);
  const [skillFormData, setSkillFormData] = useState({ name: '', level: 'intermediate' });
  const [certificationFormData, setCertificationFormData] = useState({ 
    name: '', 
    issuingOrganization: '', 
    issueDate: '', 
    expiryDate: '' 
  });
  const [performanceFormData, setPerformanceFormData] = useState({
    reviewer: '',
    reviewDate: '',
    rating: 3,
    comments: '',
    goals: []
  });
  const [showLeaveModal, setShowLeaveModal] = useState(false);
  const [leaveFormData, setLeaveFormData] = useState({
    employee: '',
    leaveType: '',
    startDate: '',
    endDate: '',
    reason: '',
    attachment: null
  });
  const [leaveTypes, setLeaveTypes] = useState([]);
  const [formData, setFormData] = useState({
    employeeId: '',
    firstName: '',
    lastName: '',
    gender: 'male',
    dateOfBirth: '',
    email: '',
    phone: '',
    address: {
      street: '',
      city: '',
      state: '',
      country: '',
      zipCode: ''
    },
    emergencyContact: {
      name: '',
      relationship: '',
      phone: '',
      email: ''
    },
    organization: '',
    branch: '',
    department: '',
    team: '',
    designation: '',
    joiningDate: '',
    employmentType: 'full_time',
    employmentStatus: 'active',
    salary: {
      basic: 0,
      allowances: 0,
      deductions: 0,
      currency: 'USD'
    },
    workSchedule: {
      shift: 'morning',
      workingDays: ['monday', 'tuesday', 'wednesday', 'thursday', 'friday'],
      workingHours: {
        start: '09:00',
        end: '18:00'
      }
    },
    status: 'active'
  });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    fetchEmployees();
    fetchOrganizations();
    fetchBranches();
    fetchDepartments();
    fetchTeams();
    fetchDesignations();
    fetchLeaveTypes();
  }, []);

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
      setLoading(true);
      const response = await employeeService.getAll();
      if (response.data.success) {
        setEmployees(response.data.data.employees || []);
      }
    } catch (err) {
      setError('Failed to fetch employees');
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

  const fetchDepartments = async () => {
    try {
      const response = await departmentService.getAll();
      if (response.data.success) {
        setDepartments(response.data.data.departments || []);
      }
    } catch (err) {
      console.error('Failed to fetch departments');
    }
  };

  const fetchTeams = async () => {
    try {
      const response = await teamService.getAll();
      if (response.data.success) {
        setTeams(response.data.data.teams || []);
      }
    } catch (err) {
      console.error('Failed to fetch teams');
    }
  };

  const fetchDesignations = async () => {
    try {
      const response = await designationService.getAll();
      if (response.data.success) {
        setDesignations(response.data.data.designations || []);
      }
    } catch (err) {
      console.error('Failed to fetch designations');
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
    const newWorkingDays = formData.workSchedule.workingDays.includes(day)
      ? formData.workSchedule.workingDays.filter(d => d !== day)
      : [...formData.workSchedule.workingDays, day];
    
    setFormData({
      ...formData,
      workSchedule: {
        ...formData.workSchedule,
        workingDays: newWorkingDays
      }
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    try {
      if (editingEmployee) {
        await employeeService.update(editingEmployee._id, formData);
        setSuccess('Employee updated successfully');
      } else {
        await employeeService.create(formData);
        setSuccess('Employee created successfully');
      }
      
      setShowModal(false);
      setEditingEmployee(null);
      resetForm();
      fetchEmployees();
      
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError(err.response?.data?.error || 'Operation failed');
    }
  };

  const handleEdit = (employee) => {
    setEditingEmployee(employee);
    setFormData({
      employeeId: employee.employeeId || '',
      firstName: employee.firstName || '',
      lastName: employee.lastName || '',
      gender: employee.gender || 'male',
      dateOfBirth: employee.dateOfBirth ? employee.dateOfBirth.split('T')[0] : '',
      email: employee.email || '',
      phone: employee.phone || '',
      address: {
        street: employee.address?.street || '',
        city: employee.address?.city || '',
        state: employee.address?.state || '',
        country: employee.address?.country || '',
        zipCode: employee.address?.zipCode || ''
      },
      emergencyContact: {
        name: employee.emergencyContact?.name || '',
        relationship: employee.emergencyContact?.relationship || '',
        phone: employee.emergencyContact?.phone || '',
        email: employee.emergencyContact?.email || ''
      },
      organization: employee.organization?._id || employee.organization || '',
      branch: employee.branch?._id || employee.branch || '',
      department: employee.department?._id || employee.department || '',
      team: employee.team?._id || employee.team || '',
      designation: employee.designation?._id || employee.designation || '',
      joiningDate: employee.joiningDate ? employee.joiningDate.split('T')[0] : '',
      employmentType: employee.employmentType || 'full_time',
      employmentStatus: employee.employmentStatus || 'active',
      salary: {
        basic: employee.salary?.basic || 0,
        allowances: employee.salary?.allowances || 0,
        deductions: employee.salary?.deductions || 0,
        currency: employee.salary?.currency || 'USD'
      },
      workSchedule: {
        shift: employee.workSchedule?.shift || 'morning',
        workingDays: employee.workSchedule?.workingDays || ['monday', 'tuesday', 'wednesday', 'thursday', 'friday'],
        workingHours: {
          start: employee.workSchedule?.workingHours?.start || '09:00',
          end: employee.workSchedule?.workingHours?.end || '18:00'
        }
      },
      status: employee.status || 'active'
    });
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this employee?')) return;

    try {
      await employeeService.delete(id);
      setSuccess('Employee deleted successfully');
      fetchEmployees();
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError(err.response?.data?.error || 'Delete failed');
    }
  };

  const handleToggleStatus = async (id, currentStatus) => {
    try {
      const newStatus = currentStatus === 'active' ? 'inactive' : 'active';
      await employeeService.toggleStatus(id, { status: newStatus });
      setSuccess('Employee status updated');
      fetchEmployees();
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError(err.response?.data?.error || 'Status update failed');
    }
  };

  const handleAddSkill = async (e) => {
    e.preventDefault();
    try {
      await employeeService.addSkill(selectedEmployee._id, skillFormData);
      setSuccess('Skill added successfully');
      setShowSkillsModal(false);
      setSkillFormData({ name: '', level: 'intermediate' });
      setSelectedEmployee(null);
      fetchEmployees();
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to add skill');
    }
  };

  const handleRemoveSkill = async (employeeId, skillId) => {
    try {
      await employeeService.removeSkill(employeeId, skillId);
      setSuccess('Skill removed successfully');
      fetchEmployees();
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to remove skill');
    }
  };

  const handleAddCertification = async (e) => {
    e.preventDefault();
    try {
      await employeeService.addCertification(selectedEmployee._id, certificationFormData);
      setSuccess('Certification added successfully');
      setShowCertificationModal(false);
      setCertificationFormData({ name: '', issuingOrganization: '', issueDate: '', expiryDate: '' });
      setSelectedEmployee(null);
      fetchEmployees();
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to add certification');
    }
  };

  const handleAddPerformanceReview = async (e) => {
    e.preventDefault();
    try {
      await employeeService.addPerformanceReview(selectedEmployee._id, performanceFormData);
      setSuccess('Performance review added successfully');
      setShowPerformanceModal(false);
      setPerformanceFormData({ reviewer: '', reviewDate: '', rating: 3, comments: '', goals: [] });
      setSelectedEmployee(null);
      fetchEmployees();
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to add performance review');
    }
  };

  const handleOpenLeaveModal = (employee) => {
    setSelectedEmployee(employee);
    setLeaveFormData({
      employee: employee._id,
      leaveType: '',
      startDate: '',
      endDate: '',
      reason: '',
      attachment: null
    });
    setShowLeaveModal(true);
  };

  const handleLeaveSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    try {
      const response = await leaveService.createLeaveRequest(leaveFormData);
      if (response.data.success) {
        setSuccess('Leave request submitted successfully');
        setShowLeaveModal(false);
        setLeaveFormData({
          employee: '',
          leaveType: '',
          startDate: '',
          endDate: '',
          reason: '',
          attachment: null
        });
        setSelectedEmployee(null);
        setTimeout(() => setSuccess(''), 3000);
      }
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to submit leave request');
    }
  };

  const handleLeaveInputChange = (e) => {
    const { name, value, files } = e.target;
    if (name === 'attachment' && files) {
      setLeaveFormData({
        ...leaveFormData,
        [name]: files[0]
      });
    } else {
      setLeaveFormData({
        ...leaveFormData,
        [name]: value
      });
    }
  };

  const handleUpdateTeam = async (employeeId, teamId) => {
    try {
      await employeeService.updateTeam(employeeId, teamId);
      setSuccess('Team assignment updated successfully');
      fetchEmployees();
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to update team');
    }
  };

  const handleUpdateDesignation = async (employeeId, designationId) => {
    try {
      await employeeService.updateDesignation(employeeId, designationId);
      setSuccess('Designation updated successfully');
      fetchEmployees();
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to update designation');
    }
  };

  const handleViewEmployee = (employee) => {
    setSelectedEmployee(employee);
    setActiveTab('details');
  };

  const resetForm = () => {
    setFormData({
      employeeId: '',
      firstName: '',
      lastName: '',
      gender: 'male',
      dateOfBirth: '',
      email: '',
      phone: '',
      address: {
        street: '',
        city: '',
        state: '',
        country: '',
        zipCode: ''
      },
      emergencyContact: {
        name: '',
        relationship: '',
        phone: '',
        email: ''
      },
      organization: '',
      branch: '',
      department: '',
      team: '',
      designation: '',
      joiningDate: '',
      employmentType: 'full_time',
      employmentStatus: 'active',
      salary: {
        basic: 0,
        allowances: 0,
        deductions: 0,
        currency: 'USD'
      },
      workSchedule: {
        shift: 'morning',
        workingDays: ['monday', 'tuesday', 'wednesday', 'thursday', 'friday'],
        workingHours: {
          start: '09:00',
          end: '18:00'
        }
      },
      status: 'active'
    });
  };

  const openModal = () => {
    resetForm();
    setEditingEmployee(null);
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setEditingEmployee(null);
    resetForm();
  };

  const getOrganizationName = (orgId) => {
    const org = organizations.find(o => o._id === orgId);
    return org ? org.name : 'Unknown';
  };

  const getBranchName = (branchId) => {
    const branch = branches.find(b => b._id === branchId);
    return branch ? branch.name : 'Unknown';
  };

  const getDepartmentName = (deptId) => {
    const dept = departments.find(d => d._id === deptId);
    return dept ? dept.name : 'Unknown';
  };

  const getTeamName = (teamId) => {
    const team = teams.find(t => t._id === teamId);
    return team ? team.name : 'None';
  };

  const getDesignationName = (desigId) => {
    const desig = designations.find(d => d._id === desigId);
    return desig ? desig.title : 'Unknown';
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'active': return '#28a745';
      case 'inactive': return '#6c757d';
      case 'suspended': return '#dc3545';
      case 'on_leave': return '#ffc107';
      case 'terminated': return '#dc3545';
      case 'resigned': return '#6c757d';
      default: return '#6c757d';
    }
  };

  const getEmploymentStatusColor = (status) => {
    switch (status) {
      case 'active': return '#28a745';
      case 'inactive': return '#6c757d';
      case 'on_leave': return '#ffc107';
      case 'terminated': return '#dc3545';
      case 'resigned': return '#6c757d';
      default: return '#6c757d';
    }
  };

  const filteredEmployees = employees.filter(employee => {
    const matchesSearch = 
      employee.firstName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      employee.lastName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      employee.employeeId.toLowerCase().includes(searchTerm.toLowerCase()) ||
      employee.email.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesDepartment = filterDepartment === 'all' || employee.department === filterDepartment;
    const matchesStatus = filterStatus === 'all' || employee.status === filterStatus;
    
    return matchesSearch && matchesDepartment && matchesStatus;
  });

  const stats = {
    total: employees.length,
    active: employees.filter(e => e.employmentStatus === 'active').length,
    onLeave: employees.filter(e => e.employmentStatus === 'on_leave').length,
    totalDepartments: new Set(employees.map(e => e.department)).size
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
    <div className="employee-management">
      <Link to="/super-admin" className="back-btn">
        <i className="fas fa-arrow-left"></i>
        Back to Dashboard
      </Link>
      
      <div className="page-header">
        <div className="header-content">
          <h1>
            <i className="fas fa-user-tie"></i>
            Employee Management
          </h1>
          <p>Manage employee records and information</p>
        </div>
        <button className="btn-primary" onClick={openModal}>
          <i className="fas fa-plus"></i>
          Add Employee
        </button>
      </div>

      {/* Statistics Cards */}
      <div className="stats-grid">
        <div className="stat-card blue">
          <div className="stat-icon">
            <i className="fas fa-users"></i>
          </div>
          <div className="stat-info">
            <h3>{stats.total}</h3>
            <p>Total Employees</p>
          </div>
        </div>
        <div className="stat-card green">
          <div className="stat-icon">
            <i className="fas fa-user-check"></i>
          </div>
          <div className="stat-info">
            <h3>{stats.active}</h3>
            <p>Active Employees</p>
          </div>
        </div>
        <div className="stat-card yellow">
          <div className="stat-icon">
            <i className="fas fa-calendar-times"></i>
          </div>
          <div className="stat-info">
            <h3>{stats.onLeave}</h3>
            <p>On Leave</p>
          </div>
        </div>
        <div className="stat-card purple">
          <div className="stat-icon">
            <i className="fas fa-sitemap"></i>
          </div>
          <div className="stat-info">
            <h3>{stats.totalDepartments}</h3>
            <p>Departments</p>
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
            placeholder="Search employees..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <div className="filter-group">
          <select value={filterDepartment} onChange={(e) => setFilterDepartment(e.target.value)}>
            <option value="all">All Departments</option>
            {departments.map(dept => (
              <option key={dept._id} value={dept._id}>{dept.name}</option>
            ))}
          </select>
          <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)}>
            <option value="all">All Status</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
            <option value="suspended">Suspended</option>
          </select>
        </div>
      </div>

      {/* Tabs */}
      <div className="tabs">
        <button 
          className={`tab ${activeTab === 'list' ? 'active' : ''}`}
          onClick={() => setActiveTab('list')}
        >
          <i className="fas fa-list"></i>
          Employee List
        </button>
        {selectedEmployee && (
          <button 
            className={`tab ${activeTab === 'details' ? 'active' : ''}`}
            onClick={() => setActiveTab('details')}
          >
            <i className="fas fa-user"></i>
            Employee Details
          </button>
        )}
      </div>

      {loading ? (
        <div className="loading">
          <i className="fas fa-spinner fa-spin"></i>
          Loading employees...
        </div>
      ) : activeTab === 'list' ? (
        <div className="employees-grid">
          {filteredEmployees.length === 0 ? (
            <div className="empty-state">
              <i className="fas fa-user-tie"></i>
              <h3>No Employees Found</h3>
              <p>Create your first employee to get started</p>
              <button className="btn-primary" onClick={openModal}>
                <i className="fas fa-plus"></i>
                Create Employee
              </button>
            </div>
          ) : (
            filteredEmployees.map((employee) => (
              <div key={employee._id} className="employee-card">
                <div className="card-header">
                  <div className="employee-avatar">
                    {employee.profilePhoto ? (
                      <img src={employee.profilePhoto} alt={employee.firstName} />
                    ) : (
                      <div className="avatar-placeholder">
                        {employee.firstName.charAt(0)}{employee.lastName.charAt(0)}
                      </div>
                    )}
                  </div>
                  <div className="employee-info">
                    <h3>{employee.firstName} {employee.lastName}</h3>
                    <span className="employee-id">{employee.employeeId}</span>
                  </div>
                  <div className="employee-status">
                    <span 
                      className="status-badge" 
                      style={{ backgroundColor: `${getStatusColor(employee.status)}20`, color: getStatusColor(employee.status) }}
                    >
                      {employee.status}
                    </span>
                  </div>
                </div>

                <div className="card-body">
                  <div className="info-row">
                    <i className="fas fa-envelope"></i>
                    <span>{employee.email}</span>
                  </div>
                  <div className="info-row">
                    <i className="fas fa-phone"></i>
                    <span>{employee.phone}</span>
                  </div>
                  <div className="info-row">
                    <i className="fas fa-building"></i>
                    <span>{getOrganizationName(employee.organization)}</span>
                  </div>
                  <div className="info-row">
                    <i className="fas fa-code-branch"></i>
                    <span>{getBranchName(employee.branch)}</span>
                  </div>
                  <div className="info-row">
                    <i className="fas fa-sitemap"></i>
                    <span>{getDepartmentName(employee.department)}</span>
                  </div>
                  <div className="info-row">
                    <i className="fas fa-user-tag"></i>
                    <span>{getDesignationName(employee.designation)}</span>
                  </div>
                  {employee.team && (
                    <div className="info-row">
                      <i className="fas fa-users"></i>
                      <span>{getTeamName(employee.team)}</span>
                    </div>
                  )}
                  <div className="info-row">
                    <i className="fas fa-calendar"></i>
                    <span>Joined: {new Date(employee.joiningDate).toLocaleDateString()}</span>
                  </div>
                  <div className="info-row">
                    <i className="fas fa-briefcase"></i>
                    <span className="employment-status" style={{ color: getEmploymentStatusColor(employee.employmentStatus) }}>
                      {employee.employmentStatus.replace('_', ' ')}
                    </span>
                  </div>
                  {employee.salary?.basic > 0 && (
                    <div className="info-row">
                      <i className="fas fa-dollar-sign"></i>
                      <span>${employee.salary.basic.toLocaleString()} {employee.salary.currency}</span>
                    </div>
                  )}
                </div>

                <div className="card-footer">
                  <button className="btn-icon" onClick={() => handleViewEmployee(employee)} title="View Details">
                    <i className="fas fa-eye"></i>
                  </button>
                  <button className="btn-icon" onClick={() => handleEdit(employee)} title="Edit">
                    <i className="fas fa-edit"></i>
                  </button>
                  <button className="btn-icon" onClick={() => handleOpenLeaveModal(employee)} title="Apply Leave">
                    <i className="fas fa-calendar-alt"></i>
                  </button>
                  <button className="btn-icon" onClick={() => handleToggleStatus(employee._id, employee.status)} title="Toggle Status">
                    <i className="fas fa-power-off"></i>
                  </button>
                  {user?.role === 'super_admin' && (
                    <button className="btn-icon btn-danger" onClick={() => handleDelete(employee._id)} title="Delete">
                      <i className="fas fa-trash"></i>
                    </button>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      ) : activeTab === 'details' && selectedEmployee && (
        <div className="employee-details">
          <div className="details-header">
            <button className="btn-secondary" onClick={() => { setActiveTab('list'); setSelectedEmployee(null); }}>
              <i className="fas fa-arrow-left"></i>
              Back to List
            </button>
            <h2>{selectedEmployee.firstName} {selectedEmployee.lastName}</h2>
            <span className="employee-id">{selectedEmployee.employeeId}</span>
          </div>

          <div className="details-content">
            {/* Skills Section */}
            <div className="details-section">
              <div className="section-header">
                <h3><i className="fas fa-tools"></i> Skills</h3>
                <button className="btn-action" onClick={() => { setSelectedEmployee(selectedEmployee); setShowSkillsModal(true); }}>
                  <i className="fas fa-plus"></i> Add Skill
                </button>
              </div>
              <div className="skills-list">
                {selectedEmployee.skills && selectedEmployee.skills.length > 0 ? (
                  selectedEmployee.skills.map((skill, index) => (
                    <div key={index} className="skill-tag">
                      <span>{skill.name}</span>
                      <span className="skill-level">{skill.level}</span>
                      <button className="remove-skill" onClick={() => handleRemoveSkill(selectedEmployee._id, skill._id)}>
                        <i className="fas fa-times"></i>
                      </button>
                    </div>
                  ))
                ) : (
                  <p className="no-data">No skills added yet</p>
                )}
              </div>
            </div>

            {/* Certifications Section */}
            <div className="details-section">
              <div className="section-header">
                <h3><i className="fas fa-certificate"></i> Certifications</h3>
                <button className="btn-action" onClick={() => { setSelectedEmployee(selectedEmployee); setShowCertificationModal(true); }}>
                  <i className="fas fa-plus"></i> Add Certification
                </button>
              </div>
              <div className="certifications-list">
                {selectedEmployee.certifications && selectedEmployee.certifications.length > 0 ? (
                  selectedEmployee.certifications.map((cert, index) => (
                    <div key={index} className="cert-card">
                      <h4>{cert.name}</h4>
                      <p>{cert.issuingOrganization}</p>
                      <p>Issued: {new Date(cert.issueDate).toLocaleDateString()}</p>
                      {cert.expiryDate && <p>Expires: {new Date(cert.expiryDate).toLocaleDateString()}</p>}
                    </div>
                  ))
                ) : (
                  <p className="no-data">No certifications added yet</p>
                )}
              </div>
            </div>

            {/* Performance Reviews Section */}
            <div className="details-section">
              <div className="section-header">
                <h3><i className="fas fa-chart-line"></i> Performance Reviews</h3>
                <button className="btn-action" onClick={() => { setSelectedEmployee(selectedEmployee); setShowPerformanceModal(true); }}>
                  <i className="fas fa-plus"></i> Add Review
                </button>
              </div>
              <div className="performance-list">
                {selectedEmployee.performanceReviews && selectedEmployee.performanceReviews.length > 0 ? (
                  selectedEmployee.performanceReviews.map((review, index) => (
                    <div key={index} className="review-card">
                      <div className="review-header">
                        <h4>Review by {review.reviewer}</h4>
                        <span className="review-date">{new Date(review.reviewDate).toLocaleDateString()}</span>
                      </div>
                      <div className="review-rating">
                        Rating: {review.rating}/5
                      </div>
                      <p className="review-comments">{review.comments}</p>
                    </div>
                  ))
                ) : (
                  <p className="no-data">No performance reviews yet</p>
                )}
              </div>
            </div>

            {/* Quick Actions */}
            <div className="details-section">
              <h3><i className="fas fa-bolt"></i> Quick Actions</h3>
              <div className="quick-actions">
                <div className="action-group">
                  <label>Change Team:</label>
                  <select 
                    value={selectedEmployee.team?._id || ''} 
                    onChange={(e) => handleUpdateTeam(selectedEmployee._id, e.target.value)}
                  >
                    <option value="">No Team</option>
                    {teams.map(team => (
                      <option key={team._id} value={team._id}>{team.name}</option>
                    ))}
                  </select>
                </div>
                <div className="action-group">
                  <label>Change Designation:</label>
                  <select 
                    value={selectedEmployee.designation?._id || ''} 
                    onChange={(e) => handleUpdateDesignation(selectedEmployee._id, e.target.value)}
                  >
                    <option value="">No Designation</option>
                    {designations.map(desig => (
                      <option key={desig._id} value={desig._id}>{desig.title}</option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={closeModal}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>{editingEmployee ? 'Edit Employee' : 'Create Employee'}</h2>
              <button className="btn-close" onClick={closeModal}>
                <i className="fas fa-times"></i>
              </button>
            </div>

            <form onSubmit={handleSubmit} className="modal-body">
              <div className="form-section">
                <h3>Basic Information</h3>
                <div className="form-row">
                  <div className="form-group">
                    <label>Employee ID *</label>
                    <input
                      type="text"
                      name="employeeId"
                      value={formData.employeeId}
                      onChange={handleInputChange}
                      required
                      placeholder="e.g., EMP001"
                      style={{ textTransform: 'uppercase' }}
                    />
                  </div>
                  <div className="form-group">
                    <label>First Name *</label>
                    <input
                      type="text"
                      name="firstName"
                      value={formData.firstName}
                      onChange={handleInputChange}
                      required
                    />
                  </div>
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label>Last Name *</label>
                    <input
                      type="text"
                      name="lastName"
                      value={formData.lastName}
                      onChange={handleInputChange}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label>Gender *</label>
                    <select name="gender" value={formData.gender} onChange={handleInputChange} required>
                      <option value="male">Male</option>
                      <option value="female">Female</option>
                      <option value="other">Other</option>
                      <option value="prefer_not_to_say">Prefer not to say</option>
                    </select>
                  </div>
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label>Date of Birth *</label>
                    <input
                      type="date"
                      name="dateOfBirth"
                      value={formData.dateOfBirth}
                      onChange={handleInputChange}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label>Email *</label>
                    <input
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={handleInputChange}
                      required
                    />
                  </div>
                </div>
                <div className="form-group">
                  <label>Phone *</label>
                  <input
                    type="text"
                    name="phone"
                    value={formData.phone}
                    onChange={handleInputChange}
                    required
                  />
                </div>
              </div>

              <div className="form-section">
                <h3>Address</h3>
                <div className="form-group">
                  <label>Street *</label>
                  <input
                    type="text"
                    name="address.street"
                    value={formData.address.street}
                    onChange={handleInputChange}
                    required
                  />
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label>City *</label>
                    <input
                      type="text"
                      name="address.city"
                      value={formData.address.city}
                      onChange={handleInputChange}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label>State *</label>
                    <input
                      type="text"
                      name="address.state"
                      value={formData.address.state}
                      onChange={handleInputChange}
                      required
                    />
                  </div>
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label>Country *</label>
                    <input
                      type="text"
                      name="address.country"
                      value={formData.address.country}
                      onChange={handleInputChange}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label>Zip Code *</label>
                    <input
                      type="text"
                      name="address.zipCode"
                      value={formData.address.zipCode}
                      onChange={handleInputChange}
                      required
                    />
                  </div>
                </div>
              </div>

              <div className="form-section">
                <h3>Emergency Contact</h3>
                <div className="form-row">
                  <div className="form-group">
                    <label>Name *</label>
                    <input
                      type="text"
                      name="emergencyContact.name"
                      value={formData.emergencyContact.name}
                      onChange={handleInputChange}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label>Relationship *</label>
                    <input
                      type="text"
                      name="emergencyContact.relationship"
                      value={formData.emergencyContact.relationship}
                      onChange={handleInputChange}
                      required
                    />
                  </div>
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label>Phone *</label>
                    <input
                      type="text"
                      name="emergencyContact.phone"
                      value={formData.emergencyContact.phone}
                      onChange={handleInputChange}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label>Email</label>
                    <input
                      type="email"
                      name="emergencyContact.email"
                      value={formData.emergencyContact.email}
                      onChange={handleInputChange}
                    />
                  </div>
                </div>
              </div>

              <div className="form-section">
                <h3>Employment Information</h3>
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
                    <label>Branch *</label>
                    <select name="branch" value={formData.branch} onChange={handleInputChange} required>
                      <option value="">Select Branch</option>
                      {branches.filter(b => !formData.organization || b.organization === formData.organization).map(branch => (
                        <option key={branch._id} value={branch._id}>{branch.name}</option>
                      ))}
                    </select>
                  </div>
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label>Department *</label>
                    <select name="department" value={formData.department} onChange={handleInputChange} required>
                      <option value="">Select Department</option>
                      {departments.filter(d => !formData.organization || d.organization === formData.organization).map(dept => (
                        <option key={dept._id} value={dept._id}>{dept.name}</option>
                      ))}
                    </select>
                  </div>
                  <div className="form-group">
                    <label>Designation *</label>
                    <select name="designation" value={formData.designation} onChange={handleInputChange} required>
                      <option value="">Select Designation</option>
                      {designations.filter(d => !formData.organization || d.organization === formData.organization).map(desig => (
                        <option key={desig._id} value={desig._id}>{desig.title}</option>
                      ))}
                    </select>
                  </div>
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label>Team</label>
                    <select name="team" value={formData.team} onChange={handleInputChange}>
                      <option value="">No Team</option>
                      {teams.filter(t => !formData.organization || t.organization === formData.organization).map(team => (
                        <option key={team._id} value={team._id}>{team.name}</option>
                      ))}
                    </select>
                  </div>
                  <div className="form-group">
                    <label>Joining Date *</label>
                    <input
                      type="date"
                      name="joiningDate"
                      value={formData.joiningDate}
                      onChange={handleInputChange}
                      required
                    />
                  </div>
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label>Employment Type *</label>
                    <select name="employmentType" value={formData.employmentType} onChange={handleInputChange} required>
                      <option value="full_time">Full Time</option>
                      <option value="part_time">Part Time</option>
                      <option value="contract">Contract</option>
                      <option value="intern">Intern</option>
                      <option value="temporary">Temporary</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label>Employment Status *</label>
                    <select name="employmentStatus" value={formData.employmentStatus} onChange={handleInputChange} required>
                      <option value="active">Active</option>
                      <option value="inactive">Inactive</option>
                      <option value="on_leave">On Leave</option>
                      <option value="terminated">Terminated</option>
                      <option value="resigned">Resigned</option>
                    </select>
                  </div>
                </div>
                <div className="form-group">
                  <label>Status</label>
                  <select name="status" value={formData.status} onChange={handleInputChange}>
                    <option value="active">Active</option>
                    <option value="inactive">Inactive</option>
                    <option value="suspended">Suspended</option>
                  </select>
                </div>
              </div>

              <div className="form-section">
                <h3>Salary</h3>
                <div className="form-row">
                  <div className="form-group">
                    <label>Basic Salary</label>
                    <input
                      type="number"
                      name="salary.basic"
                      value={formData.salary.basic}
                      onChange={handleInputChange}
                      min="0"
                      step="1000"
                    />
                  </div>
                  <div className="form-group">
                    <label>Allowances</label>
                    <input
                      type="number"
                      name="salary.allowances"
                      value={formData.salary.allowances}
                      onChange={handleInputChange}
                      min="0"
                      step="1000"
                    />
                  </div>
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label>Deductions</label>
                    <input
                      type="number"
                      name="salary.deductions"
                      value={formData.salary.deductions}
                      onChange={handleInputChange}
                      min="0"
                      step="1000"
                    />
                  </div>
                  <div className="form-group">
                    <label>Currency</label>
                    <select name="salary.currency" value={formData.salary.currency} onChange={handleInputChange}>
                      <option value="USD">USD</option>
                      <option value="EUR">EUR</option>
                      <option value="GBP">GBP</option>
                      <option value="PKR">PKR</option>
                      <option value="INR">INR</option>
                    </select>
                  </div>
                </div>
              </div>

              <div className="form-section">
                <h3>Work Schedule</h3>
                <div className="form-row">
                  <div className="form-group">
                    <label>Shift</label>
                    <select name="workSchedule.shift" value={formData.workSchedule.shift} onChange={handleInputChange}>
                      <option value="morning">Morning</option>
                      <option value="evening">Evening</option>
                      <option value="night">Night</option>
                      <option value="flexible">Flexible</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label>Working Hours</label>
                    <div className="time-inputs">
                      <input
                        type="time"
                        name="workSchedule.workingHours.start"
                        value={formData.workSchedule.workingHours.start}
                        onChange={handleInputChange}
                      />
                      <span>to</span>
                      <input
                        type="time"
                        name="workSchedule.workingHours.end"
                        value={formData.workSchedule.workingHours.end}
                        onChange={handleInputChange}
                      />
                    </div>
                  </div>
                </div>
                <div className="form-group">
                  <label>Working Days</label>
                  <div className="working-days">
                    {['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'].map(day => (
                      <label key={day} className="day-checkbox">
                        <input
                          type="checkbox"
                          checked={formData.workSchedule.workingDays.includes(day)}
                          onChange={() => handleWorkingDaysChange(day)}
                        />
                        <span>{day.charAt(0).toUpperCase() + day.slice(1)}</span>
                      </label>
                    ))}
                  </div>
                </div>
              </div>

              <div className="modal-footer">
                <button type="button" className="btn-secondary" onClick={closeModal}>
                  Cancel
                </button>
                <button type="submit" className="btn-primary">
                  <i className="fas fa-save"></i>
                  {editingEmployee ? 'Update' : 'Create'} Employee
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Skills Modal */}
      {showSkillsModal && (
        <div className="modal-overlay" onClick={() => setShowSkillsModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Add Skill</h2>
              <button className="btn-close" onClick={() => setShowSkillsModal(false)}>
                <i className="fas fa-times"></i>
              </button>
            </div>
            <form onSubmit={handleAddSkill} className="modal-body">
              <div className="form-group">
                <label>Skill Name *</label>
                <input
                  type="text"
                  value={skillFormData.name}
                  onChange={(e) => setSkillFormData({ ...skillFormData, name: e.target.value })}
                  required
                />
              </div>
              <div className="form-group">
                <label>Skill Level</label>
                <select
                  value={skillFormData.level}
                  onChange={(e) => setSkillFormData({ ...skillFormData, level: e.target.value })}
                >
                  <option value="beginner">Beginner</option>
                  <option value="intermediate">Intermediate</option>
                  <option value="advanced">Advanced</option>
                  <option value="expert">Expert</option>
                </select>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn-secondary" onClick={() => setShowSkillsModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn-primary">
                  <i className="fas fa-plus"></i> Add Skill
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Certification Modal */}
      {showCertificationModal && (
        <div className="modal-overlay" onClick={() => setShowCertificationModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Add Certification</h2>
              <button className="btn-close" onClick={() => setShowCertificationModal(false)}>
                <i className="fas fa-times"></i>
              </button>
            </div>
            <form onSubmit={handleAddCertification} className="modal-body">
              <div className="form-group">
                <label>Certification Name *</label>
                <input
                  type="text"
                  value={certificationFormData.name}
                  onChange={(e) => setCertificationFormData({ ...certificationFormData, name: e.target.value })}
                  required
                />
              </div>
              <div className="form-group">
                <label>Issuing Organization *</label>
                <input
                  type="text"
                  value={certificationFormData.issuingOrganization}
                  onChange={(e) => setCertificationFormData({ ...certificationFormData, issuingOrganization: e.target.value })}
                  required
                />
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Issue Date *</label>
                  <input
                    type="date"
                    value={certificationFormData.issueDate}
                    onChange={(e) => setCertificationFormData({ ...certificationFormData, issueDate: e.target.value })}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Expiry Date</label>
                  <input
                    type="date"
                    value={certificationFormData.expiryDate}
                    onChange={(e) => setCertificationFormData({ ...certificationFormData, expiryDate: e.target.value })}
                  />
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn-secondary" onClick={() => setShowCertificationModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn-primary">
                  <i className="fas fa-plus"></i> Add Certification
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Performance Review Modal */}
      {showPerformanceModal && (
        <div className="modal-overlay" onClick={() => setShowPerformanceModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Add Performance Review</h2>
              <button className="btn-close" onClick={() => setShowPerformanceModal(false)}>
                <i className="fas fa-times"></i>
              </button>
            </div>
            <form onSubmit={handleAddPerformanceReview} className="modal-body">
              <div className="form-group">
                <label>Reviewer *</label>
                <input
                  type="text"
                  value={performanceFormData.reviewer}
                  onChange={(e) => setPerformanceFormData({ ...performanceFormData, reviewer: e.target.value })}
                  required
                />
              </div>
              <div className="form-group">
                <label>Review Date *</label>
                <input
                  type="date"
                  value={performanceFormData.reviewDate}
                  onChange={(e) => setPerformanceFormData({ ...performanceFormData, reviewDate: e.target.value })}
                  required
                />
              </div>
              <div className="form-group">
                <label>Rating (1-5) *</label>
                <input
                  type="number"
                  min="1"
                  max="5"
                  value={performanceFormData.rating}
                  onChange={(e) => setPerformanceFormData({ ...performanceFormData, rating: parseInt(e.target.value) })}
                  required
                />
              </div>
              <div className="form-group">
                <label>Comments</label>
                <textarea
                  value={performanceFormData.comments}
                  onChange={(e) => setPerformanceFormData({ ...performanceFormData, comments: e.target.value })}
                  rows="3"
                />
              </div>
              <div className="modal-footer">
                <button type="button" className="btn-secondary" onClick={() => setShowPerformanceModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn-primary">
                  <i className="fas fa-plus"></i> Add Review
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Leave Application Modal */}
      {showLeaveModal && (
        <div className="modal-overlay" onClick={() => setShowLeaveModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Apply Leave for {selectedEmployee?.firstName} {selectedEmployee?.lastName}</h2>
              <button className="btn-close" onClick={() => setShowLeaveModal(false)}>
                <i className="fas fa-times"></i>
              </button>
            </div>
            <form onSubmit={handleLeaveSubmit} className="modal-body">
              <div className="form-group">
                <label>Leave Type *</label>
                <select name="leaveType" value={leaveFormData.leaveType} onChange={handleLeaveInputChange} required>
                  <option value="">Select Leave Type</option>
                  {leaveTypes.map(type => (
                    <option key={type._id} value={type._id}>{type.name} ({type.days} days)</option>
                  ))}
                </select>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Start Date *</label>
                  <input
                    type="date"
                    name="startDate"
                    value={leaveFormData.startDate}
                    onChange={handleLeaveInputChange}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>End Date *</label>
                  <input
                    type="date"
                    name="endDate"
                    value={leaveFormData.endDate}
                    onChange={handleLeaveInputChange}
                    required
                  />
                </div>
              </div>
              <div className="form-group">
                <label>Reason *</label>
                <textarea
                  name="reason"
                  value={leaveFormData.reason}
                  onChange={handleLeaveInputChange}
                  rows="3"
                  required
                  placeholder="Please provide reason for leave request"
                />
              </div>
              <div className="form-group">
                <label>Attachment (Optional)</label>
                <input
                  type="file"
                  name="attachment"
                  onChange={handleLeaveInputChange}
                  accept=".pdf,.jpg,.jpeg,.png"
                />
              </div>
              <div className="modal-footer">
                <button type="button" className="btn-secondary" onClick={() => setShowLeaveModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn-primary">
                  <i className="fas fa-paper-plane"></i> Submit Leave Request
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default EmployeeManagement;
