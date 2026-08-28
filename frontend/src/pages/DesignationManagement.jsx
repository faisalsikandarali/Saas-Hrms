import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { designationService } from '../services/designationService';
import { organizationService } from '../services/organizationService';
import { departmentService } from '../services/departmentService';
import './DesignationManagement.css';

const DesignationManagement = () => {
  const { user } = useAuth();
  const [designations, setDesignations] = useState([]);
  const [organizations, setOrganizations] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingDesignation, setEditingDesignation] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterLevel, setFilterLevel] = useState('all');
  const [filterStatus, setFilterStatus] = useState('all');
  const [formData, setFormData] = useState({
    title: '',
    code: '',
    organization: '',
    department: '',
    level: 'entry_level',
    description: '',
    responsibilities: [''],
    requirements: [''],
    salaryRange: {
      min: 0,
      max: 0,
      currency: 'USD'
    },
    reportingTo: '',
    status: 'active'
  });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    fetchDesignations();
    fetchOrganizations();
    fetchDepartments();
  }, []);

  const fetchDesignations = async () => {
    try {
      setLoading(true);
      const response = await designationService.getAll();
      if (response.data.success) {
        setDesignations(response.data.data.designations || []);
      }
    } catch (err) {
      setError('Failed to fetch designations');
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

  const handleArrayChange = (e, fieldName) => {
    const value = e.target.value;
    if (value && !formData[fieldName].includes(value)) {
      setFormData({
        ...formData,
        [fieldName]: [...formData[fieldName], value]
      });
    }
  };

  const handleRemoveArrayItem = (fieldName, index) => {
    setFormData({
      ...formData,
      [fieldName]: formData[fieldName].filter((_, i) => i !== index)
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    try {
      if (editingDesignation) {
        await designationService.update(editingDesignation._id, formData);
        setSuccess('Designation updated successfully');
      } else {
        await designationService.create(formData);
        setSuccess('Designation created successfully');
      }
      
      setShowModal(false);
      setEditingDesignation(null);
      resetForm();
      fetchDesignations();
      
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError(err.response?.data?.error || 'Operation failed');
    }
  };

  const handleEdit = (designation) => {
    setEditingDesignation(designation);
    setFormData({
      title: designation.title || '',
      code: designation.code || '',
      organization: designation.organization?._id || designation.organization || '',
      department: designation.department?._id || designation.department || '',
      level: designation.level || 'entry_level',
      description: designation.description || '',
      responsibilities: designation.responsibilities || [],
      requirements: designation.requirements || [],
      salaryRange: {
        min: designation.salaryRange?.min || 0,
        max: designation.salaryRange?.max || 0,
        currency: designation.salaryRange?.currency || 'USD'
      },
      reportingTo: designation.reportingTo?._id || designation.reportingTo || '',
      status: designation.status || 'active'
    });
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this designation?')) return;

    try {
      await designationService.delete(id);
      setSuccess('Designation deleted successfully');
      fetchDesignations();
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError(err.response?.data?.error || 'Delete failed');
    }
  };

  const handleToggleStatus = async (id) => {
    try {
      await designationService.toggleStatus(id);
      setSuccess('Designation status updated');
      fetchDesignations();
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError(err.response?.data?.error || 'Status update failed');
    }
  };

  const resetForm = () => {
    setFormData({
      title: '',
      code: '',
      organization: '',
      department: '',
      level: 'entry_level',
      description: '',
      responsibilities: [],
      requirements: [],
      salaryRange: {
        min: 0,
        max: 0,
        currency: 'USD'
      },
      reportingTo: '',
      status: 'active'
    });
  };

  const openModal = () => {
    resetForm();
    setEditingDesignation(null);
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setEditingDesignation(null);
    resetForm();
  };

  const getOrganizationName = (orgId) => {
    const org = organizations.find(o => o._id === orgId);
    return org ? org.name : 'Unknown';
  };

  const getDepartmentName = (deptId) => {
    const dept = departments.find(d => d._id === deptId);
    return dept ? dept.name : 'Unknown';
  };

  const getReportingToName = (reportingId) => {
    const designation = designations.find(d => d._id === reportingId);
    return designation ? designation.title : 'None';
  };

  const getLevelColor = (level) => {
    switch (level) {
      case 'executive': return '#e74c3c';
      case 'senior_management': return '#f39c12';
      case 'middle_management': return '#27ae60';
      case 'entry_level': return '#3498db';
      case 'intern': return '#9b59b6';
      default: return '#95a5a6';
    }
  };

  const getLevelLabel = (level) => {
    switch (level) {
      case 'executive': return 'Executive';
      case 'senior_management': return 'Senior Management';
      case 'middle_management': 'Middle Management';
      case 'entry_level': 'Entry Level';
      case 'intern': 'Intern';
      default: level;
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'active': return '#28a745';
      case 'inactive': return '#6c757d';
      case 'suspended': return '#dc3545';
      default: return '#6c757d';
    }
  };

  const filteredDesignations = designations.filter(designation => {
    const matchesSearch = designation.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         designation.code.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesLevel = filterLevel === 'all' || designation.level === filterLevel;
    const matchesStatus = filterStatus === 'all' || designation.status === filterStatus;
    
    return matchesSearch && matchesLevel && matchesStatus;
  });

  const stats = {
    total: designations.length,
    executive: designations.filter(d => d.level === 'executive').length,
    seniorManagement: designations.filter(d => d.level === 'senior_management').length,
    middleManagement: designations.filter(d => d.level === 'middle_management').length,
    entryLevel: designations.filter(d => d.level === 'entry_level').length,
    intern: designations.filter(d => d.level === 'intern').length,
    totalEmployees: designations.reduce((sum, d) => sum + (d.employeeCount || 0), 0)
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
    <div className="designation-management">
      <Link to="/super-admin" className="back-btn">
        <i className="fas fa-arrow-left"></i>
        Back to Dashboard
      </Link>
      
      <div className="page-header">
        <div className="header-content">
          <h1>
            <i className="fas fa-user-tag"></i>
            Designation Management
          </h1>
          <p>Manage job titles and their configurations</p>
        </div>
        <button className="btn-primary" onClick={openModal}>
          <i className="fas fa-plus"></i>
          Add Designation
        </button>
      </div>

      {/* Statistics Cards */}
      <div className="stats-grid">
        <div className="stat-card blue">
          <div className="stat-icon">
            <i className="fas fa-user-tag"></i>
          </div>
          <div className="stat-info">
            <h3>{stats.total}</h3>
            <p>Total Designations</p>
          </div>
        </div>
        <div className="stat-card purple">
          <div className="stat-icon">
            <i className="fas fa-crown"></i>
          </div>
          <div className="stat-info">
            <h3>{stats.executive}</h3>
            <p>Executive</p>
          </div>
        </div>
        <div className="stat-card orange">
          <div className="stat-icon">
            <i className="fas fa-users"></i>
          </div>
          <div className="stat-info">
            <h3>{stats.totalEmployees}</h3>
            <p>Total Employees</p>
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
            placeholder="Search designations..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <div className="filter-group">
          <select value={filterLevel} onChange={(e) => setFilterLevel(e.target.value)}>
            <option value="all">All Levels</option>
            <option value="executive">Executive</option>
            <option value="senior_management">Senior Management</option>
            <option value="middle_management">Middle Management</option>
            <option value="entry_level">Entry Level</option>
            <option value="intern">Intern</option>
          </select>
          <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)}>
            <option value="all">All Status</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
            <option value="suspended">Suspended</option>
          </select>
        </div>
      </div>

      {loading ? (
        <div className="loading">
          <i className="fas fa-spinner fa-spin"></i>
          Loading designations...
        </div>
      ) : (
        <div className="designations-grid">
          {filteredDesignations.length === 0 ? (
            <div className="empty-state">
              <i className="fas fa-user-tag"></i>
              <h3>No Designations Found</h3>
              <p>Create your first designation to get started</p>
              <button className="btn-primary" onClick={openModal}>
                <i className="fas fa-plus"></i>
                Create Designation
              </button>
            </div>
          ) : (
            filteredDesignations.map((designation) => (
              <div key={designation._id} className="designation-card">
                <div className="card-header">
                  <div className="designation-icon" style={{ backgroundColor: `${getLevelColor(designation.level)}20` }}>
                    <i className="fas fa-briefcase"></i>
                  </div>
                  <div className="designation-info">
                    <h3>{designation.title}</h3>
                    <span className="designation-code">{designation.code}</span>
                  </div>
                  <div className="designation-status">
                    <span 
                      className="status-badge" 
                      style={{ backgroundColor: `${getStatusColor(designation.status)}20`, color: getStatusColor(designation.status) }}
                    >
                      {designation.status}
                    </span>
                  </div>
                </div>

                <div className="card-body">
                  <div className="info-row">
                    <i className="fas fa-building"></i>
                    <span>{getOrganizationName(designation.organization)}</span>
                  </div>
                  <div className="info-row">
                    <i className="fas fa-sitemap"></i>
                    <span>{getDepartmentName(designation.department)}</span>
                  </div>
                  <div className="info-row">
                    <i className="fas fa-layer-group"></i>
                    <span style={{ color: getLevelColor(designation.level) }}>
                      {getLevelLabel(designation.level)}
                    </span>
                  </div>
                  {designation.reportingTo && (
                    <div className="info-row">
                      <i className="fas fa-user-tie"></i>
                      <span>Reports to: {getReportingToName(designation.reportingTo)}</span>
                    </div>
                  )}
                  <div className="info-row">
                    <i className="fas fa-users"></i>
                    <span>{designation.employeeCount || 0} Employees</span>
                  </div>
                  {designation.salaryRange?.max > 0 && (
                    <div className="info-row">
                      <i className="fas fa-dollar-sign"></i>
                      <span>${designation.salaryRange.min.toLocaleString()} - ${designation.salaryRange.max.toLocaleString()} {designation.salaryRange.currency}</span>
                    </div>
                  )}
                  {designation.description && (
                    <div className="description-text">
                      <i className="fas fa-info-circle"></i>
                      <span>{designation.description}</span>
                    </div>
                  )}
                </div>

                <div className="card-footer">
                  <button className="btn-icon" onClick={() => handleEdit(designation)} title="Edit">
                    <i className="fas fa-edit"></i>
                  </button>
                  <button className="btn-icon" onClick={() => handleToggleStatus(designation._id)} title="Toggle Status">
                    <i className="fas fa-power-off"></i>
                  </button>
                  {user?.role === 'super_admin' && (
                    <button className="btn-icon btn-danger" onClick={() => handleDelete(designation._id)} title="Delete">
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
              <h2>{editingDesignation ? 'Edit Designation' : 'Create Designation'}</h2>
              <button className="btn-close" onClick={closeModal}>
                <i className="fas fa-times"></i>
              </button>
            </div>

            <form onSubmit={handleSubmit} className="modal-body">
              <div className="form-section">
                <h3>Basic Information</h3>
                <div className="form-row">
                  <div className="form-group">
                    <label>Designation Title *</label>
                    <input
                      type="text"
                      name="title"
                      value={formData.title}
                      onChange={handleInputChange}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label>Designation Code *</label>
                    <input
                      type="text"
                      name="code"
                      value={formData.code}
                      onChange={handleInputChange}
                      required
                      placeholder="e.g., DES001"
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
                    <label>Department *</label>
                    <select name="department" value={formData.department} onChange={handleInputChange} required>
                      <option value="">Select Department</option>
                      {departments.filter(d => !formData.organization || d.organization === formData.organization).map(dept => (
                        <option key={dept._id} value={dept._id}>{dept.name}</option>
                      ))}
                    </select>
                  </div>
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label>Level *</label>
                    <select name="level" value={formData.level} onChange={handleInputChange} required>
                      <option value="entry_level">Entry Level</option>
                      <option value="middle_management">Middle Management</option>
                      <option value="senior_management">Senior Management</option>
                      <option value="executive">Executive</option>
                      <option value="intern">Intern</option>
                    </select>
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
                <div className="form-group">
                  <label>Description</label>
                  <textarea
                    name="description"
                    value={formData.description}
                    onChange={handleInputChange}
                    rows="3"
                    placeholder="Brief description of the designation"
                  />
                </div>
              </div>

              <div className="form-section">
                <h3>Salary Range</h3>
                <div className="form-row">
                  <div className="form-group">
                    <label>Minimum Salary</label>
                    <input
                      type="number"
                      name="salaryRange.min"
                      value={formData.salaryRange.min}
                      onChange={handleInputChange}
                      min="0"
                      step="1000"
                    />
                  </div>
                  <div className="form-group">
                    <label>Maximum Salary</label>
                    <input
                      type="number"
                      name="salaryRange.max"
                      value={formData.salaryRange.max}
                      onChange={handleInputChange}
                      min="0"
                      step="1000"
                    />
                  </div>
                </div>
                <div className="form-group">
                  <label>Currency</label>
                  <select name="salaryRange.currency" value={formData.salaryRange.currency} onChange={handleInputChange}>
                    <option value="USD">USD</option>
                    <option value="EUR">EUR</option>
                    <option value="GBP">GBP</option>
                    <option value="PKR">PKR</option>
                    <option value="INR">INR</option>
                  </select>
                </div>
              </div>

              <div className="form-section">
                <h3>Responsibilities</h3>
                <div className="array-input-group">
                  <input
                    type="text"
                    placeholder="Add responsibility and press Enter"
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleArrayChange(e, 'responsibilities');
                        e.target.value = '';
                      }
                    }}
                  />
                  <div className="array-items">
                    {formData.responsibilities.map((item, index) => (
                      <span key={index} className="array-item">
                        {item}
                        <button type="button" onClick={() => handleRemoveArrayItem('responsibilities', index)}>
                          <i className="fas fa-times"></i>
                        </button>
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              <div className="form-section">
                <h3>Requirements</h3>
                <div className="array-input-group">
                  <input
                    type="text"
                    placeholder="Add requirement and press Enter"
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleArrayChange(e, 'requirements');
                        e.target.value = '';
                      }
                    }}
                  />
                  <div className="array-items">
                    {formData.requirements.map((item, index) => (
                      <span key={index} className="array-item">
                        {item}
                        <button type="button" onClick={() => handleRemoveArrayItem('requirements', index)}>
                          <i className="fas fa-times"></i>
                        </button>
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              <div className="form-section">
                <h3>Reporting Structure</h3>
                <div className="form-group">
                  <label>Reports To</label>
                  <select name="reportingTo" value={formData.reportingTo} onChange={handleInputChange}>
                    <option value="">None</option>
                    {designations.filter(d => d._id !== editingDesignation?._id).map(d => (
                      <option key={d._id} value={d._id}>{d.title}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="modal-footer">
                <button type="button" className="btn-secondary" onClick={closeModal}>
                  Cancel
                </button>
                <button type="submit" className="btn-primary">
                  <i className="fas fa-save"></i>
                  {editingDesignation ? 'Update' : 'Create'} Designation
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default DesignationManagement;
