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
  const [showModal, setShowModal] = useState(false);
  const [editingBranch, setEditingBranch] = useState(null);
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
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    fetchBranches();
    fetchOrganizations();
  }, []);

  const fetchBranches = async () => {
    try {
      setLoading(true);
      const response = await branchService.getAll();
      if (response.data.success) {
        setBranches(response.data.data.branches || []);
      }
    } catch (err) {
      setError('Failed to fetch branches');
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

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    
    if (type === 'checkbox') {
      setFormData({
        ...formData,
        [name]: checked
      });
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

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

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
      setError(err.response?.data?.error || 'Operation failed');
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
    const org = organizations.find(o => o._id === orgId);
    return org ? org.name : 'Unknown';
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'active': return '#28a745';
      case 'inactive': return '#6c757d';
      case 'suspended': return '#dc3545';
      default: return '#6c757d';
    }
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
    <div className="branch-management">
      <Link to="/super-admin" className="back-btn">
        <i className="fas fa-arrow-left"></i>
        Back to Dashboard
      </Link>
      <div className="page-header">
        <div className="header-content">
          <h1>
            <i className="fas fa-code-branch"></i>
            Branch Management
          </h1>
          <p>Manage branches and their configurations</p>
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

      {loading ? (
        <div className="loading">
          <i className="fas fa-spinner fa-spin"></i>
          Loading branches...
        </div>
      ) : (
        <div className="branches-grid">
          {branches.length === 0 ? (
            <div className="empty-state">
              <i className="fas fa-code-branch"></i>
              <h3>No Branches Found</h3>
              <p>Create your first branch to get started</p>
              <button className="btn-primary" onClick={openModal}>
                <i className="fas fa-plus"></i>
                Create Branch
              </button>
            </div>
          ) : (
            branches.map((branch) => (
              <div key={branch._id} className="branch-card">
                <div className="card-header">
                  <div className="branch-icon">
                    <i className="fas fa-building"></i>
                  </div>
                  <div className="branch-info">
                    <h3>{branch.name}</h3>
                    <span className="branch-code">{branch.code}</span>
                    {branch.headBranch && (
                      <span className="head-badge">
                        <i className="fas fa-crown"></i>
                        Head Branch
                      </span>
                    )}
                  </div>
                  <div className="branch-status">
                    <span 
                      className="status-badge" 
                      style={{ backgroundColor: `${getStatusColor(branch.status)}20`, color: getStatusColor(branch.status) }}
                    >
                      {branch.status}
                    </span>
                  </div>
                </div>

                <div className="card-body">
                  <div className="info-row">
                    <i className="fas fa-building"></i>
                    <span>{getOrganizationName(branch.organization)}</span>
                  </div>
                  <div className="info-row">
                    <i className="fas fa-map-marker-alt"></i>
                    <span>
                      {branch.address?.city}, {branch.address?.state}, {branch.address?.country}
                    </span>
                  </div>
                  <div className="info-row">
                    <i className="fas fa-street-view"></i>
                    <span>{branch.address?.street}</span>
                  </div>
                  <div className="info-row">
                    <i className="fas fa-envelope"></i>
                    <span>{branch.contact?.email}</span>
                  </div>
                  <div className="info-row">
                    <i className="fas fa-phone"></i>
                    <span>{branch.contact?.phone}</span>
                  </div>
                  <div className="info-row">
                    <i className="fas fa-users"></i>
                    <span>{branch.employeeCount || 0} Employees</span>
                  </div>
                  {branch.branchManager && (
                    <div className="info-row">
                      <i className="fas fa-user-tie"></i>
                      <span>Manager: {branch.branchManager.name || 'Not assigned'}</span>
                    </div>
                  )}
                </div>

                <div className="card-footer">
                  <button className="btn-icon" onClick={() => handleEdit(branch)} title="Edit">
                    <i className="fas fa-edit"></i>
                  </button>
                  <button className="btn-icon" onClick={() => handleToggleStatus(branch._id)} title="Toggle Status">
                    <i className="fas fa-power-off"></i>
                  </button>
                  {user?.role === 'super_admin' && (
                    <button className="btn-icon btn-danger" onClick={() => handleDelete(branch._id)} title="Delete">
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
              <h2>{editingBranch ? 'Edit Branch' : 'Create Branch'}</h2>
              <button className="btn-close" onClick={closeModal}>
                <i className="fas fa-times"></i>
              </button>
            </div>

            <form onSubmit={handleSubmit} className="modal-body">
              <div className="form-section">
                <h3>Basic Information</h3>
                <div className="form-row">
                  <div className="form-group">
                    <label>Branch Name *</label>
                    <input
                      type="text"
                      name="name"
                      value={formData.name}
                      onChange={handleInputChange}
                      required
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
                      placeholder="e.g., BR001"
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
                    <span>Mark as Head Branch</span>
                  </label>
                </div>
              </div>

              <div className="form-section">
                <h3>Contact Information</h3>
                <div className="form-row">
                  <div className="form-group">
                    <label>Email *</label>
                    <input
                      type="email"
                      name="contact.email"
                      value={formData.contact.email}
                      onChange={handleInputChange}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label>Phone *</label>
                    <input
                      type="tel"
                      name="contact.phone"
                      value={formData.contact.phone}
                      onChange={handleInputChange}
                      required
                    />
                  </div>
                </div>
              </div>

              <div className="form-section">
                <h3>Address</h3>
                <div className="form-group">
                  <label>Street Address *</label>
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
                    <label>State/Province *</label>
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
                <h3>Location (Optional)</h3>
                <div className="form-row">
                  <div className="form-group">
                    <label>Latitude</label>
                    <input
                      type="number"
                      step="any"
                      value={formData.location.coordinates[0]}
                      onChange={(e) => {
                        const newCoords = [...formData.location.coordinates];
                        newCoords[0] = parseFloat(e.target.value) || 0;
                        setFormData({ ...formData, location: { coordinates: newCoords } });
                      }}
                    />
                  </div>
                  <div className="form-group">
                    <label>Longitude</label>
                    <input
                      type="number"
                      step="any"
                      value={formData.location.coordinates[1]}
                      onChange={(e) => {
                        const newCoords = [...formData.location.coordinates];
                        newCoords[1] = parseFloat(e.target.value) || 0;
                        setFormData({ ...formData, location: { coordinates: newCoords } });
                      }}
                    />
                  </div>
                </div>
              </div>

              <div className="modal-footer">
                <button type="button" className="btn-secondary" onClick={closeModal}>
                  Cancel
                </button>
                <button type="submit" className="btn-primary">
                  <i className="fas fa-save"></i>
                  {editingBranch ? 'Update' : 'Create'} Branch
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
