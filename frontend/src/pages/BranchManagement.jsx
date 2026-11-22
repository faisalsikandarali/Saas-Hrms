import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { branchService } from '../services/branchService';
import { organizationService } from '../services/organizationService';
import './BranchManagement.css';

const BranchManagement = () => {
  const { user } = useAuth();
  const [branches, setBranches] = useState([]);
  const [organizations, setOrganizations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [editingBranch, setEditingBranch] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterOrg, setFilterOrg] = useState('all');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [mounted, setMounted] = useState(false);

  const [formData, setFormData] = useState({
    name: '',
    code: '',
    organization: '',
    contact: {
      email: '',
      phone: ''
    },
    address: {
      street: '',
      city: '',
      state: '',
      country: '',
      zipCode: ''
    },
    location: {
      coordinates: [0, 0]
    },
    status: 'active',
    headBranch: false,
    branchManager: ''
  });

  useEffect(() => {
    setMounted(true);
    fetchBranches();
    fetchOrganizations();
  }, []);

  const fetchBranches = async () => {
    try {
      setLoading(true);
      setError('');
      const response = await branchService.getAll();
      if (response && response.data && response.data.success) {
        setBranches(response.data.data.branches || response.data.data || []);
      } else {
        setBranches(Array.isArray(response?.data) ? response.data : []);
      }
    } catch (err) {
      console.error('Fetch branches error:', err);
      setError('Failed to fetch branches: ' + (err.response?.data?.error || err.message || 'Unknown error'));
      setBranches([]);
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

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    
    if (type === 'checkbox') {
      setFormData(prev => ({
        ...prev,
        [name]: checked
      }));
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
      if (editingBranch) {
        await branchService.update(editingBranch._id, formData);
        setSuccess('Branch updated successfully');
      } else {
        await branchService.create(formData);
        setSuccess('Branch created successfully');
      }
      
      setShowModal(false);
      setEditingBranch(null);
      resetForm();
      fetchBranches();
      
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError(err.response?.data?.error || 'Operation failed. Please check form inputs.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleEdit = (branch) => {
    setEditingBranch(branch);
    setFormData({
      name: branch.name || '',
      code: branch.code || '',
      organization: branch.organization?._id || branch.organization || '',
      contact: {
        email: branch.contact?.email || '',
        phone: branch.contact?.phone || ''
      },
      address: {
        street: branch.address?.street || '',
        city: branch.address?.city || '',
        state: branch.address?.state || '',
        country: branch.address?.country || '',
        zipCode: branch.address?.zipCode || ''
      },
      location: {
        coordinates: branch.location?.coordinates || [0, 0]
      },
      status: branch.status || 'active',
      headBranch: branch.headBranch || false,
      branchManager: branch.branchManager?._id || branch.branchManager || ''
    });
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this branch?')) return;

    try {
      await branchService.delete(id);
      setSuccess('Branch deleted successfully');
      fetchBranches();
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError(err.response?.data?.error || 'Delete failed');
    }
  };

  const handleToggleStatus = async (id) => {
    try {
      await branchService.toggleStatus(id);
      setSuccess('Branch status updated');
      fetchBranches();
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
      contact: {
        email: '',
        phone: ''
      },
      address: {
        street: '',
        city: '',
        state: '',
        country: '',
        zipCode: ''
      },
      location: {
        coordinates: [0, 0]
      },
      status: 'active',
      headBranch: false,
      branchManager: ''
    });
  };

  const openModal = () => {
    resetForm();
    setEditingBranch(null);
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setEditingBranch(null);
    resetForm();
  };

  const getOrganizationName = (orgId) => {
    const id = typeof orgId === 'object' ? orgId?._id : orgId;
    const org = organizations.find(o => o._id === id);
    return org ? org.name : (typeof orgId === 'object' && orgId?.name ? orgId.name : 'Unknown Org');
  };

  const filteredBranches = branches.filter(branch => {
    const matchesSearch = 
      (branch.name || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (branch.code || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (branch.address?.city || '').toLowerCase().includes(searchTerm.toLowerCase());

    const matchesStatus = filterStatus === 'all' || branch.status === filterStatus;
    const orgId = typeof branch.organization === 'object' ? branch.organization?._id : branch.organization;
    const matchesOrg = filterOrg === 'all' || orgId === filterOrg;

    return matchesSearch && matchesStatus && matchesOrg;
  });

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
        <p>You don't have permission to access Branch Management.</p>
      </div>
    );
  }

  return (
    <div className="branch-management">
      <div className="page-header">
        <div className="header-content">
          <h1>
            <i className="fas fa-code-branch"></i>
            Branch Management
          </h1>
          <p>Manage office locations, head branches, and regional configurations</p>
        </div>
        <button className="btn-primary" onClick={openModal}>
          <i className="fas fa-plus"></i>
          Add Branch
        </button>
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
            placeholder="Search by branch name, code, or city..."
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
        </div>
      </div>

      {loading ? (
        <div className="loading">
          <i className="fas fa-spinner fa-spin"></i>
          Loading branches...
        </div>
      ) : error && branches.length === 0 ? (
        <div className="error-state">
          <i className="fas fa-exclamation-triangle"></i>
          <h3>Failed to Load Branches</h3>
          <p>{error}</p>
          <button className="btn-primary" onClick={fetchBranches}>
            <i className="fas fa-redo"></i>
            Retry Loading
          </button>
        </div>
      ) : (
        <div className="branches-grid">
          {filteredBranches.length === 0 ? (
            <div className="empty-state">
              <i className="fas fa-code-branch"></i>
              <h3>No Branches Found</h3>
              <p>Create your first office branch to start assigning staff and departments.</p>
              <button className="btn-primary" onClick={openModal}>
                <i className="fas fa-plus"></i>
                Create Branch
              </button>
            </div>
          ) : (
            filteredBranches.map((branch) => (
              <div key={branch._id} className="branch-card">
                <div className="card-header">
                  <div className="branch-icon">
                    <i className="fas fa-building"></i>
                  </div>
                  <div className="branch-info">
                    <h3>{branch.name}</h3>
                    <div className="badge-row">
                      <span className="branch-code">{branch.code}</span>
                      {branch.headBranch && (
                        <span className="head-badge">
                          <i className="fas fa-crown"></i> Head Branch
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="branch-status">
                    <span className={`status-badge ${branch.status}`}>
                      <i className={`fas ${branch.status === 'active' ? 'fa-check-circle' : 'fa-pause-circle'}`}></i>
                      {branch.status}
                    </span>
                  </div>
                </div>

                <div className="card-body">
                  <div className="info-row">
                    <i className="fas fa-sitemap"></i>
                    <span><strong>Organization:</strong> {getOrganizationName(branch.organization)}</span>
                  </div>
                  <div className="info-row">
                    <i className="fas fa-map-marker-alt"></i>
                    <span>
                      {branch.address?.city || branch.address?.state || branch.address?.country
                        ? `${branch.address?.city || ''}${branch.address?.city && branch.address?.country ? ', ' : ''}${branch.address?.country || ''}`
                        : 'No location provided'}
                    </span>
                  </div>
                  <div className="info-row">
                    <i className="fas fa-road"></i>
                    <span>{branch.address?.street || 'No street specified'}</span>
                  </div>
                  <div className="info-row">
                    <i className="fas fa-envelope"></i>
                    <span>{branch.contact?.email || 'No email provided'}</span>
                  </div>
                  <div className="info-row">
                    <i className="fas fa-phone"></i>
                    <span>{branch.contact?.phone || 'No phone number'}</span>
                  </div>
                  <div className="info-row">
                    <i className="fas fa-users"></i>
                    <span>{branch.employeeCount || 0} Employees Assigned</span>
                  </div>
                </div>

                <div className="card-footer">
                  <button className="btn-icon" onClick={() => handleEdit(branch)} title="Edit Branch">
                    <i className="fas fa-edit"></i>
                  </button>
                  <button 
                    className={`btn-icon ${branch.status === 'active' ? 'btn-warning' : 'btn-success'}`}
                    onClick={() => handleToggleStatus(branch._id)} 
                    title="Toggle Status"
                  >
                    <i className={`fas ${branch.status === 'active' ? 'fa-pause' : 'fa-play'}`}></i>
                  </button>
                  {user?.role === 'super_admin' && (
                    <button className="btn-icon btn-danger" onClick={() => handleDelete(branch._id)} title="Delete Branch">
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
                <i className={`fas ${editingBranch ? 'fa-edit' : 'fa-plus-circle'}`}></i>
                <h2>{editingBranch ? 'Edit Branch' : 'Create Branch'}</h2>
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
                    <label>Branch Name *</label>
                    <input
                      type="text"
                      name="name"
                      value={formData.name}
                      onChange={handleInputChange}
                      required
                      placeholder="e.g. Headquarters North"
                    />
                  </div>
                  <div className="form-group">
                    <label>Branch Code *</label>
                    <input
                      type="text"
                      name="code"
                      value={formData.code}
                      onChange={handleInputChange}
                      required
                      placeholder="e.g. BR001"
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
                    <label>Status</label>
                    <select name="status" value={formData.status} onChange={handleInputChange}>
                      <option value="active">Active</option>
                      <option value="inactive">Inactive</option>
                      <option value="suspended">Suspended</option>
                    </select>
                  </div>
                </div>

                <div className="form-group checkbox-group">
                  <label className="checkbox-label">
                    <input
                      type="checkbox"
                      name="headBranch"
                      checked={formData.headBranch}
                      onChange={handleInputChange}
                    />
                    <span>Mark as Head Branch (Primary Headquarters)</span>
                  </label>
                </div>
              </div>

              <div className="form-section">
                <div className="section-title">
                  <i className="fas fa-envelope"></i>
                  <span>Contact Information</span>
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label>Branch Email *</label>
                    <input
                      type="email"
                      name="contact.email"
                      value={formData.contact.email}
                      onChange={handleInputChange}
                      required
                      placeholder="branch@company.com"
                    />
                  </div>
                  <div className="form-group">
                    <label>Branch Phone *</label>
                    <input
                      type="tel"
                      name="contact.phone"
                      value={formData.contact.phone}
                      onChange={handleInputChange}
                      required
                      placeholder="+1 (555) 000-0000"
                    />
                  </div>
                </div>
              </div>

              <div className="form-section">
                <div className="section-title">
                  <i className="fas fa-map-marker-alt"></i>
                  <span>Address & Location</span>
                </div>
                <div className="form-group">
                  <label>Street Address *</label>
                  <input
                    type="text"
                    name="address.street"
                    value={formData.address.street}
                    onChange={handleInputChange}
                    required
                    placeholder="123 Tech Park"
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
                      placeholder="San Francisco"
                    />
                  </div>
                  <div className="form-group">
                    <label>State / Province *</label>
                    <input
                      type="text"
                      name="address.state"
                      value={formData.address.state}
                      onChange={handleInputChange}
                      required
                      placeholder="California"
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
                      placeholder="USA"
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
                      placeholder="94105"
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
                      {editingBranch ? 'Update Branch' : 'Create Branch'}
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

export default BranchManagement;
