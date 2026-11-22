import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { departmentService } from '../services/departmentService';
import { organizationService } from '../services/organizationService';
import { branchService } from '../services/branchService';
import './DepartmentManagement.css';

const DepartmentManagement = () => {
  const { user } = useAuth();
  const [departments, setDepartments] = useState([]);
  const [organizations, setOrganizations] = useState([]);
  const [branches, setBranches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [editingDept, setEditingDept] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterOrg, setFilterOrg] = useState('all');
  const [filterBranch, setFilterBranch] = useState('all');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [mounted, setMounted] = useState(false);

  const [formData, setFormData] = useState({
    name: '',
    code: '',
    organization: '',
    branch: '',
    description: '',
    headOfDepartment: '',
    contact: {
      email: '',
      phone: ''
    },
    location: {
      floor: '',
      building: '',
      section: ''
    },
    status: 'active',
    budget: {
      annual: 0,
      allocated: 0,
      spent: 0
    }
  });

  useEffect(() => {
    setMounted(true);
    fetchDepartments();
    fetchOrganizations();
    fetchBranches();
  }, []);

  const fetchDepartments = async () => {
    try {
      setLoading(true);
      setError('');
      const response = await departmentService.getAll();
      if (response && response.data && response.data.success) {
        setDepartments(response.data.data.departments || response.data.data || []);
      } else {
        setDepartments(Array.isArray(response?.data) ? response.data : []);
      }
    } catch (err) {
      console.error('Fetch departments error:', err);
      setError('Failed to fetch departments: ' + (err.response?.data?.error || err.message || 'Unknown error'));
      setDepartments([]);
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

  const fetchBranches = async () => {
    try {
      const response = await branchService.getAll();
      if (response && response.data && response.data.success) {
        setBranches(response.data.data.branches || response.data.data || []);
      } else {
        setBranches(Array.isArray(response?.data) ? response.data : []);
      }
    } catch (err) {
      console.error('Failed to fetch branches:', err);
      setBranches([]);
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

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setSubmitting(true);

    try {
      if (editingDept) {
        await departmentService.update(editingDept._id, formData);
        setSuccess('Department updated successfully');
      } else {
        await departmentService.create(formData);
        setSuccess('Department created successfully');
      }
      
      setShowModal(false);
      setEditingDept(null);
      resetForm();
      fetchDepartments();
      
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError(err.response?.data?.error || 'Operation failed. Please check form inputs.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleEdit = (dept) => {
    setEditingDept(dept);
    setFormData({
      name: dept.name || '',
      code: dept.code || '',
      organization: dept.organization?._id || dept.organization || '',
      branch: dept.branch?._id || dept.branch || '',
      description: dept.description || '',
      headOfDepartment: dept.headOfDepartment?._id || dept.headOfDepartment || '',
      contact: {
        email: dept.contact?.email || '',
        phone: dept.contact?.phone || ''
      },
      location: {
        floor: dept.location?.floor || '',
        building: dept.location?.building || '',
        section: dept.location?.section || ''
      },
      status: dept.status || 'active',
      budget: {
        annual: dept.budget?.annual || 0,
        allocated: dept.budget?.allocated || 0,
        spent: dept.budget?.spent || 0
      }
    });
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this department?')) return;

    try {
      await departmentService.delete(id);
      setSuccess('Department deleted successfully');
      fetchDepartments();
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError(err.response?.data?.error || 'Delete failed');
    }
  };

  const handleToggleStatus = async (id) => {
    try {
      await departmentService.toggleStatus(id);
      setSuccess('Department status updated');
      fetchDepartments();
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError(err.response?.data?.error || 'Status update failed');
    }
  };

  const resetForm = () => {
    setFormData({
      name: '',
      code: '',
      organization: '',
      branch: '',
      description: '',
      headOfDepartment: '',
      contact: {
        email: '',
        phone: ''
      },
      location: {
        floor: '',
        building: '',
        section: ''
      },
      status: 'active',
      budget: {
        annual: 0,
        allocated: 0,
        spent: 0
      }
    });
  };

  const openModal = () => {
    resetForm();
    setEditingDept(null);
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setEditingDept(null);
    resetForm();
  };

  const getOrganizationName = (orgId) => {
    const id = typeof orgId === 'object' ? orgId?._id : orgId;
    const org = organizations.find(o => o._id === id);
    return org ? org.name : (typeof orgId === 'object' && orgId?.name ? orgId.name : 'Unknown Org');
  };

  const getBranchName = (branchId) => {
    const id = typeof branchId === 'object' ? branchId?._id : branchId;
    const branch = branches.find(b => b._id === id);
    return branch ? branch.name : (typeof branchId === 'object' && branchId?.name ? branchId.name : 'All Branches');
  };

  const getBudgetProgress = (spent, annual) => {
    if (!annual || annual === 0) return 0;
    return Math.min(100, Math.round((spent / annual) * 100));
  };

  const filteredDepartments = departments.filter(dept => {
    const matchesSearch = 
      (dept.name || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (dept.code || '').toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStatus = filterStatus === 'all' || dept.status === filterStatus;
    const orgId = typeof dept.organization === 'object' ? dept.organization?._id : dept.organization;
    const matchesOrg = filterOrg === 'all' || orgId === filterOrg;
    const branchId = typeof dept.branch === 'object' ? dept.branch?._id : dept.branch;
    const matchesBranch = filterBranch === 'all' || branchId === filterBranch;
    
    return matchesSearch && matchesStatus && matchesOrg && matchesBranch;
  });

  const stats = {
    total: departments.length,
    active: departments.filter(d => d.status === 'active').length,
    totalEmployees: departments.reduce((sum, d) => sum + (d.employeeCount || 0), 0),
    totalBudget: departments.reduce((sum, d) => sum + (d.budget?.annual || 0), 0)
  };

  if (!mounted) {
    return (
      <div className="loading">
        <i className="fas fa-spinner fa-spin"></i>
        Loading...
      </div>
    );
  }

  if (user?.role !== 'super_admin' && user?.role !== 'hr_manager' && user?.role !== 'dept_manager') {
    return (
      <div className="access-denied">
        <i className="fas fa-lock"></i>
        <h2>Access Denied</h2>
        <p>You don't have permission to access Department Management.</p>
      </div>
    );
  }

  return (
    <div className="department-management">
      <div className="page-header">
        <div className="header-content">
          <h1>
            <i className="fas fa-sitemap"></i>
            Department Management
          </h1>
          <p>Manage enterprise divisions, operational units, and departmental budgets</p>
        </div>
        <button className="btn-primary" onClick={openModal}>
          <i className="fas fa-plus"></i>
          Add Department
        </button>
      </div>

      {/* Statistics Cards */}
      <div className="stats-grid">
        <div className="stat-card blue">
          <div className="stat-icon">
            <i className="fas fa-sitemap"></i>
          </div>
          <div className="stat-info">
            <h3>{stats.total}</h3>
            <p>Total Departments</p>
          </div>
        </div>
        <div className="stat-card green">
          <div className="stat-icon">
            <i className="fas fa-check-circle"></i>
          </div>
          <div className="stat-info">
            <h3>{stats.active}</h3>
            <p>Active</p>
          </div>
        </div>
        <div className="stat-card orange">
          <div className="stat-icon">
            <i className="fas fa-users"></i>
          </div>
          <div className="stat-info">
            <h3>{stats.totalEmployees}</h3>
            <p>Total Staff</p>
          </div>
        </div>
        <div className="stat-card purple">
          <div className="stat-icon">
            <i className="fas fa-wallet"></i>
          </div>
          <div className="stat-info">
            <h3>${stats.totalBudget > 0 ? (stats.totalBudget / 1000).toFixed(0) + 'K' : '0'}</h3>
            <p>Annual Budget</p>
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
            placeholder="Search departments by name or code..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <div className="filter-group">
          <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)}>
            <option value="all">All Status</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
            <option value="suspended">Suspended</option>
          </select>
          <select value={filterOrg} onChange={(e) => setFilterOrg(e.target.value)}>
            <option value="all">All Organizations</option>
            {organizations.map(org => (
              <option key={org._id} value={org._id}>{org.name}</option>
            ))}
          </select>
          <select value={filterBranch} onChange={(e) => setFilterBranch(e.target.value)}>
            <option value="all">All Branches</option>
            {branches.map(b => (
              <option key={b._id} value={b._id}>{b.name}</option>
            ))}
          </select>
        </div>
      </div>

      {loading ? (
        <div className="loading">
          <i className="fas fa-spinner fa-spin"></i>
          Loading departments...
        </div>
      ) : error && departments.length === 0 ? (
        <div className="error-state">
          <i className="fas fa-exclamation-triangle"></i>
          <h3>Failed to Load Departments</h3>
          <p>{error}</p>
          <button className="btn-primary" onClick={fetchDepartments}>
            <i className="fas fa-redo"></i>
            Retry Loading
          </button>
        </div>
      ) : (
        <div className="departments-grid">
          {filteredDepartments.length === 0 ? (
            <div className="empty-state">
              <i className="fas fa-sitemap"></i>
              <h3>No Departments Found</h3>
              <p>Create your first department to configure team hierarchies and budgets.</p>
              <button className="btn-primary" onClick={openModal}>
                <i className="fas fa-plus"></i>
                Create Department
              </button>
            </div>
          ) : (
            filteredDepartments.map((dept) => {
              const progress = getBudgetProgress(dept.budget?.spent, dept.budget?.annual);
              return (
                <div key={dept._id} className="department-card">
                  <div className="card-header">
                    <div className="dept-icon">
                      <i className="fas fa-building"></i>
                    </div>
                    <div className="dept-info">
                      <h3>{dept.name}</h3>
                      <span className="dept-code">{dept.code}</span>
                    </div>
                    <div className="dept-status">
                      <span className={`status-badge ${dept.status}`}>
                        <i className={`fas ${dept.status === 'active' ? 'fa-check-circle' : 'fa-pause-circle'}`}></i>
                        {dept.status}
                      </span>
                    </div>
                  </div>

                  <div className="card-body">
                    <div className="info-row">
                      <i className="fas fa-sitemap"></i>
                      <span><strong>Org:</strong> {getOrganizationName(dept.organization)}</span>
                    </div>
                    <div className="info-row">
                      <i className="fas fa-code-branch"></i>
                      <span><strong>Branch:</strong> {getBranchName(dept.branch)}</span>
                    </div>
                    <div className="info-row">
                      <i className="fas fa-map-marker-alt"></i>
                      <span>
                        {dept.location?.building || dept.location?.floor
                          ? `${dept.location.building || ''} ${dept.location.floor ? `(Floor ${dept.location.floor})` : ''}`
                          : 'No location details'}
                      </span>
                    </div>
                    <div className="info-row">
                      <i className="fas fa-envelope"></i>
                      <span>{dept.contact?.email || 'No email specified'}</span>
                    </div>
                    <div className="info-row">
                      <i className="fas fa-phone"></i>
                      <span>{dept.contact?.phone || 'No phone number'}</span>
                    </div>
                    <div className="info-row">
                      <i className="fas fa-users"></i>
                      <span>{dept.employeeCount || 0} Employees Assigned</span>
                    </div>

                    {dept.budget?.annual > 0 && (
                      <div className="budget-section">
                        <div className="budget-header">
                          <span>Budget Utilized ({progress}%)</span>
                          <span>${dept.budget?.spent || 0} / ${dept.budget?.annual || 0}</span>
                        </div>
                        <div className="progress-bar">
                          <div 
                            className="progress-fill"
                            style={{ 
                              width: `${progress}%`,
                              backgroundColor: progress >= 90 ? '#EF4444' : progress >= 70 ? '#F59E0B' : '#10B981'
                            }}
                          ></div>
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="card-footer">
                    <button className="btn-icon" onClick={() => handleEdit(dept)} title="Edit Department">
                      <i className="fas fa-edit"></i>
                    </button>
                    <button 
                      className={`btn-icon ${dept.status === 'active' ? 'btn-warning' : 'btn-success'}`}
                      onClick={() => handleToggleStatus(dept._id)} 
                      title="Toggle Status"
                    >
                      <i className={`fas ${dept.status === 'active' ? 'fa-pause' : 'fa-play'}`}></i>
                    </button>
                    {user?.role === 'super_admin' && (
                      <button className="btn-icon btn-danger" onClick={() => handleDelete(dept._id)} title="Delete Department">
                        <i className="fas fa-trash"></i>
                      </button>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}

      {/* Backdrop Blur Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={closeModal}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div className="header-title">
                <i className={`fas ${editingDept ? 'fa-edit' : 'fa-plus-circle'}`}></i>
                <h2>{editingDept ? 'Edit Department' : 'Create Department'}</h2>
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
                    <label>Department Name *</label>
                    <input
                      type="text"
                      name="name"
                      value={formData.name}
                      onChange={handleInputChange}
                      required
                      placeholder="e.g. Human Resources"
                    />
                  </div>
                  <div className="form-group">
                    <label>Department Code *</label>
                    <input
                      type="text"
                      name="code"
                      value={formData.code}
                      onChange={handleInputChange}
                      required
                      placeholder="e.g. HR001"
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
                    <label>Branch *</label>
                    <select name="branch" value={formData.branch} onChange={handleInputChange} required>
                      <option value="">Select Branch</option>
                      {branches.filter(b => !formData.organization || b.organization === formData.organization || b.organization?._id === formData.organization).map(branch => (
                        <option key={branch._id} value={branch._id}>{branch.name}</option>
                      ))}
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

                <div className="form-group">
                  <label>Description</label>
                  <textarea
                    name="description"
                    value={formData.description}
                    onChange={handleInputChange}
                    rows="3"
                    placeholder="Brief description of department scope and functions"
                  />
                </div>
              </div>

              <div className="form-section">
                <div className="section-title">
                  <i className="fas fa-envelope"></i>
                  <span>Contact Details</span>
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label>Department Email *</label>
                    <input
                      type="email"
                      name="contact.email"
                      value={formData.contact.email}
                      onChange={handleInputChange}
                      required
                      placeholder="hr@company.com"
                    />
                  </div>
                  <div className="form-group">
                    <label>Department Phone *</label>
                    <input
                      type="tel"
                      name="contact.phone"
                      value={formData.contact.phone}
                      onChange={handleInputChange}
                      required
                      placeholder="+1 (555) 123-4567"
                    />
                  </div>
                </div>
              </div>

              <div className="form-section">
                <div className="section-title">
                  <i className="fas fa-map-marker-alt"></i>
                  <span>Office Location</span>
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label>Building</label>
                    <input
                      type="text"
                      name="location.building"
                      value={formData.location.building}
                      onChange={handleInputChange}
                      placeholder="e.g. Main Tower"
                    />
                  </div>
                  <div className="form-group">
                    <label>Floor</label>
                    <input
                      type="text"
                      name="location.floor"
                      value={formData.location.floor}
                      onChange={handleInputChange}
                      placeholder="e.g. 4th Floor"
                    />
                  </div>
                </div>
              </div>

              <div className="form-section">
                <div className="section-title">
                  <i className="fas fa-wallet"></i>
                  <span>Budget Allocation</span>
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label>Annual Budget ($)</label>
                    <input
                      type="number"
                      name="budget.annual"
                      value={formData.budget.annual}
                      onChange={handleInputChange}
                      min="0"
                      step="1000"
                    />
                  </div>
                  <div className="form-group">
                    <label>Spent Budget ($)</label>
                    <input
                      type="number"
                      name="budget.spent"
                      value={formData.budget.spent}
                      onChange={handleInputChange}
                      min="0"
                      step="1000"
                    />
                  </div>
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
                      {editingDept ? 'Update Department' : 'Create Department'}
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

export default DepartmentManagement;
