import { useState, useEffect } from 'react';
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
  const [submitting, setSubmitting] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [editingDesignation, setEditingDesignation] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterLevel, setFilterLevel] = useState('all');
  const [filterStatus, setFilterStatus] = useState('all');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [mounted, setMounted] = useState(false);

  const [formData, setFormData] = useState({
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

  useEffect(() => {
    setMounted(true);
    fetchDesignations();
    fetchOrganizations();
    fetchDepartments();
  }, []);

  const fetchDesignations = async () => {
    try {
      setLoading(true);
      setError('');
      const response = await designationService.getAll();
      if (response && response.data && response.data.success) {
        setDesignations(response.data.data.designations || response.data.data || []);
      } else {
        setDesignations(Array.isArray(response?.data) ? response.data : []);
      }
    } catch (err) {
      console.error('Fetch designations error:', err);
      setError('Failed to fetch designations: ' + (err.response?.data?.error || err.message || 'Unknown error'));
      setDesignations([]);
    } finally {
      setLoading(false);
    }
  };

  const fetchOrganizations = async () => {
    try {
      const response = await organizationService.getAll();
      if (response && response.data && response.data.success) {
        setOrganizations(response.data.data.organizations || response.data.data || []);
      } else {
        setOrganizations(Array.isArray(response?.data) ? response.data : []);
      }
    } catch (err) {
      console.error('Failed to fetch organizations:', err);
      setOrganizations([]);
    }
  };

  const fetchDepartments = async () => {
    try {
      const response = await departmentService.getAll();
      if (response && response.data && response.data.success) {
        setDepartments(response.data.data.departments || response.data.data || []);
      } else {
        setDepartments(Array.isArray(response?.data) ? response.data : []);
      }
    } catch (err) {
      console.error('Failed to fetch departments:', err);
      setDepartments([]);
    }
  };

  const handleInputChange = (e) => {
    const { name, value, type } = e.target;
    
    if (type === 'number') {
      if (name.includes('.')) {
        const [parent, child] = name.split('.');
        setFormData(prev => ({
          ...prev,
          [parent]: {
            ...prev[parent],
            [child]: parseFloat(value) || 0
          }
        }));
      } else {
        setFormData(prev => ({
          ...prev,
          [name]: parseFloat(value) || 0
        }));
      }
    } else if (name.includes('.')) {
      const [parent, child] = name.split('.');
      setFormData(prev => ({
        ...prev,
        [parent]: {
          ...prev[parent],
          [child]: value
        }
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        [name]: value
      }));
    }
  };

  const handleArrayAdd = (fieldName, textValue) => {
    if (!textValue || textValue.trim() === '') return;
    setFormData(prev => ({
      ...prev,
      [fieldName]: [...prev[fieldName], textValue.trim()]
    }));
  };

  const handleRemoveArrayItem = (fieldName, index) => {
    setFormData(prev => ({
      ...prev,
      [fieldName]: prev[fieldName].filter((_, i) => i !== index)
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setSubmitting(true);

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
      setError(err.response?.data?.error || 'Operation failed. Please check form inputs.');
    } finally {
      setSubmitting(false);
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
    const id = typeof orgId === 'object' ? orgId?._id : orgId;
    const org = organizations.find(o => o._id === id);
    return org ? org.name : (typeof orgId === 'object' && orgId?.name ? orgId.name : 'Unknown Org');
  };

  const getDepartmentName = (deptId) => {
    const id = typeof deptId === 'object' ? deptId?._id : deptId;
    const dept = departments.find(d => d._id === id);
    return dept ? dept.name : (typeof deptId === 'object' && deptId?.name ? deptId.name : 'Unknown Dept');
  };

  const getReportingToName = (reportingId) => {
    const id = typeof reportingId === 'object' ? reportingId?._id : reportingId;
    const designation = designations.find(d => d._id === id);
    return designation ? designation.title : (typeof reportingId === 'object' && reportingId?.title ? reportingId.title : 'None');
  };

  const getLevelLabel = (level) => {
    switch (level) {
      case 'executive': return 'Executive';
      case 'senior_management': return 'Senior Management';
      case 'middle_management': return 'Middle Management';
      case 'entry_level': return 'Entry Level';
      case 'intern': return 'Intern';
      default: return level || 'Standard';
    }
  };

  const filteredDesignations = designations.filter(designation => {
    const matchesSearch = 
      (designation.title || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (designation.code || '').toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesLevel = filterLevel === 'all' || designation.level === filterLevel;
    const matchesStatus = filterStatus === 'all' || designation.status === filterStatus;
    
    return matchesSearch && matchesLevel && matchesStatus;
  });

  const stats = {
    total: designations.length,
    executive: designations.filter(d => d.level === 'executive').length,
    seniorManagement: designations.filter(d => d.level === 'senior_management').length,
    totalEmployees: designations.reduce((sum, d) => sum + (d.employeeCount || 0), 0)
  };

  if (!mounted) {
    return (
      <div className="loading">
        <i className="fas fa-spinner fa-spin"></i>
        Loading...
      </div>
    );
  }

  if (user?.role !== 'super_admin' && user?.role !== 'hr_manager') {
    return (
      <div className="access-denied">
        <i className="fas fa-lock"></i>
        <h2>Access Denied</h2>
        <p>You don't have permission to access Designation Management.</p>
      </div>
    );
  }

  return (
    <div className="designation-management">
      <div className="page-header">
        <div className="header-content">
          <h1>
            <i className="fas fa-user-tag"></i>
            Designation Management
          </h1>
          <p>Manage job titles, role hierarchies, and compensation tiers</p>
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
            <p>Executive Roles</p>
          </div>
        </div>
        <div className="stat-card green">
          <div className="stat-icon">
            <i className="fas fa-user-shield"></i>
          </div>
          <div className="stat-info">
            <h3>{stats.seniorManagement}</h3>
            <p>Senior Management</p>
          </div>
        </div>
        <div className="stat-card orange">
          <div className="stat-icon">
            <i className="fas fa-users"></i>
          </div>
          <div className="stat-info">
            <h3>{stats.totalEmployees}</h3>
            <p>Total Staff Assigned</p>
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

      {/* Filters Bar */}
      <div className="filters-bar">
        <div className="search-box">
          <i className="fas fa-search"></i>
          <input
            type="text"
            placeholder="Search designations by title or code..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <div className="filter-group">
          <select value={filterLevel} onChange={(e) => setFilterLevel(e.target.value)}>
            <option value="all">All Role Levels</option>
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
      ) : error && designations.length === 0 ? (
        <div className="error-state">
          <i className="fas fa-exclamation-triangle"></i>
          <h3>Failed to Load Designations</h3>
          <p>{error}</p>
          <button className="btn-primary" onClick={fetchDesignations}>
            <i className="fas fa-redo"></i>
            Retry Loading
          </button>
        </div>
      ) : (
        <div className="designations-grid">
          {filteredDesignations.length === 0 ? (
            <div className="empty-state">
              <i className="fas fa-user-tag"></i>
              <h3>No Designations Found</h3>
              <p>Create your first job title designation to establish organizational roles.</p>
              <button className="btn-primary" onClick={openModal}>
                <i className="fas fa-plus"></i>
                Create Designation
              </button>
            </div>
          ) : (
            filteredDesignations.map((designation) => (
              <div key={designation._id} className="designation-card">
                <div className="card-header">
                  <div className={`designation-icon level-${designation.level || 'entry_level'}`}>
                    <i className="fas fa-briefcase"></i>
                  </div>
                  <div className="designation-info">
                    <h3>{designation.title}</h3>
                    <span className="designation-code">{designation.code}</span>
                  </div>
                  <div className="designation-status">
                    <span className={`status-badge ${designation.status}`}>
                      <i className={`fas ${designation.status === 'active' ? 'fa-check-circle' : 'fa-pause-circle'}`}></i>
                      {designation.status}
                    </span>
                  </div>
                </div>

                <div className="card-body">
                  <div className="info-row">
                    <i className="fas fa-building"></i>
                    <span><strong>Org:</strong> {getOrganizationName(designation.organization)}</span>
                  </div>
                  <div className="info-row">
                    <i className="fas fa-sitemap"></i>
                    <span><strong>Dept:</strong> {getDepartmentName(designation.department)}</span>
                  </div>
                  <div className="info-row">
                    <i className="fas fa-layer-group"></i>
                    <span className={`level-pill level-${designation.level || 'entry_level'}`}>
                      {getLevelLabel(designation.level)}
                    </span>
                  </div>
                  {designation.reportingTo && (
                    <div className="info-row">
                      <i className="fas fa-user-tie"></i>
                      <span><strong>Reports to:</strong> {getReportingToName(designation.reportingTo)}</span>
                    </div>
                  )}
                  <div className="info-row">
                    <i className="fas fa-users"></i>
                    <span>{designation.employeeCount || 0} Employees Assigned</span>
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
                  <button className="btn-icon" onClick={() => handleEdit(designation)} title="Edit Designation">
                    <i className="fas fa-edit"></i>
                  </button>
                  <button 
                    className={`btn-icon ${designation.status === 'active' ? 'btn-warning' : 'btn-success'}`}
                    onClick={() => handleToggleStatus(designation._id)} 
                    title="Toggle Status"
                  >
                    <i className={`fas ${designation.status === 'active' ? 'fa-pause' : 'fa-play'}`}></i>
                  </button>
                  {user?.role === 'super_admin' && (
                    <button className="btn-icon btn-danger" onClick={() => handleDelete(designation._id)} title="Delete Designation">
                      <i className="fas fa-trash"></i>
                    </button>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* Backdrop Blur Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={closeModal}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div className="header-title">
                <i className={`fas ${editingDesignation ? 'fa-edit' : 'fa-plus-circle'}`}></i>
                <h2>{editingDesignation ? 'Edit Designation' : 'Create Designation'}</h2>
              </div>
              <button className="btn-close" onClick={closeModal}>
                <i className="fas fa-times"></i>
              </button>
            </div>

            <form onSubmit={handleSubmit} className="modal-body">
              <div className="form-section">
                <div className="section-title">
                  <i className="fas fa-info-circle"></i>
                  <span>Basic Information</span>
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label>Designation Title *</label>
                    <input
                      type="text"
                      name="title"
                      value={formData.title}
                      onChange={handleInputChange}
                      required
                      placeholder="e.g. Senior Software Engineer"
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
                      placeholder="e.g. DES001"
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
                      {departments.filter(d => !formData.organization || d.organization === formData.organization || d.organization?._id === formData.organization).map(dept => (
                        <option key={dept._id} value={dept._id}>{dept.name}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label>Role Level *</label>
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
                    placeholder="Brief description of designation duties and overview"
                  />
                </div>
              </div>

              <div className="form-section">
                <div className="section-title">
                  <i className="fas fa-dollar-sign"></i>
                  <span>Salary Range & Compensation</span>
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label>Minimum Salary ($)</label>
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
                    <label>Maximum Salary ($)</label>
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
                    <option value="USD">USD ($)</option>
                    <option value="EUR">EUR (€)</option>
                    <option value="GBP">GBP (£)</option>
                    <option value="PKR">PKR (Rs)</option>
                    <option value="INR">INR (₹)</option>
                  </select>
                </div>
              </div>

              <div className="form-section">
                <div className="section-title">
                  <i className="fas fa-tasks"></i>
                  <span>Responsibilities</span>
                </div>
                <div className="array-input-group">
                  <input
                    type="text"
                    placeholder="Type a key responsibility and press Enter..."
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleArrayAdd('responsibilities', e.target.value);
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
                <div className="section-title">
                  <i className="fas fa-list-check"></i>
                  <span>Requirements & Qualifications</span>
                </div>
                <div className="array-input-group">
                  <input
                    type="text"
                    placeholder="Type a key requirement and press Enter..."
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleArrayAdd('requirements', e.target.value);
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
                <div className="section-title">
                  <i className="fas fa-sitemap"></i>
                  <span>Reporting Structure</span>
                </div>
                <div className="form-group">
                  <label>Reports To Designation</label>
                  <select name="reportingTo" value={formData.reportingTo} onChange={handleInputChange}>
                    <option value="">None (Top Level Role)</option>
                    {designations.filter(d => d._id !== editingDesignation?._id).map(d => (
                      <option key={d._id} value={d._id}>{d.title}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="modal-footer">
                <button type="button" className="btn-secondary" onClick={closeModal} disabled={submitting}>
                  Cancel
                </button>
                <button type="submit" className="btn-primary" disabled={submitting}>
                  {submitting ? (
                    <>
                      <i className="fas fa-spinner fa-spin"></i>
                      Saving...
                    </>
                  ) : (
                    <>
                      <i className="fas fa-save"></i>
                      {editingDesignation ? 'Update Designation' : 'Create Designation'}
                    </>
                  )}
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
