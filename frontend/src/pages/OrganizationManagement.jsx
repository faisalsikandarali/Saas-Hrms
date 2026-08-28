import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { organizationService } from '../services/organizationService';
import './OrganizationManagement.css';

const OrganizationManagement = () => {
  const { user } = useAuth();
  const [organizations, setOrganizations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingOrg, setEditingOrg] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    code: '',
    logo: '',
    website: '',
    industry: '',
    size: '',
    description: '',
    address: {
      street: '',
      city: '',
      state: '',
      country: '',
      zipCode: ''
    },
    contact: {
      phone: '',
      email: '',
      alternateEmail: ''
    },
    socialMedia: {
      linkedin: '',
      twitter: '',
      facebook: ''
    }
  });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    fetchOrganizations();
  }, []);

  const fetchOrganizations = async () => {
    try {
      setLoading(true);
      const response = await organizationService.getAll();
      if (response.data.success) {
        setOrganizations(response.data.data.organizations || []);
      }
    } catch (err) {
      setError('Failed to fetch organizations');
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    
    // Handle nested objects
    if (name.includes('.')) {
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
      if (editingOrg) {
        await organizationService.update(editingOrg._id, formData);
        setSuccess('Organization updated successfully');
      } else {
        await organizationService.create(formData);
        setSuccess('Organization created successfully');
      }
      
      setShowModal(false);
      setEditingOrg(null);
      resetForm();
      fetchOrganizations();
      
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError(err.response?.data?.error || 'Operation failed');
    }
  };

  const handleEdit = (org) => {
    setEditingOrg(org);
    setFormData({
      name: org.name || '',
      code: org.code || '',
      logo: org.logo || '',
      website: org.website || '',
      industry: org.industry || '',
      size: org.size || '',
      description: org.description || '',
      address: {
        street: org.address?.street || '',
        city: org.address?.city || '',
        state: org.address?.state || '',
        country: org.address?.country || '',
        zipCode: org.address?.zipCode || ''
      },
      contact: {
        phone: org.contact?.phone || '',
        email: org.contact?.email || '',
        alternateEmail: org.contact?.alternateEmail || ''
      },
      socialMedia: {
        linkedin: org.socialMedia?.linkedin || '',
        twitter: org.socialMedia?.twitter || '',
        facebook: org.socialMedia?.facebook || ''
      }
    });
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this organization?')) return;

    try {
      await organizationService.delete(id);
      setSuccess('Organization deleted successfully');
      fetchOrganizations();
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError(err.response?.data?.error || 'Delete failed');
    }
  };

  const handleToggleStatus = async (id) => {
    try {
      await organizationService.toggleStatus(id);
      setSuccess('Organization status updated');
      fetchOrganizations();
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError(err.response?.data?.error || 'Status update failed');
    }
  };

  const resetForm = () => {
    setFormData({
      name: '',
      code: '',
      logo: '',
      website: '',
      industry: '',
      size: '',
      description: '',
      address: {
        street: '',
        city: '',
        state: '',
        country: '',
        zipCode: ''
      },
      contact: {
        phone: '',
        email: '',
        alternateEmail: ''
      },
      socialMedia: {
        linkedin: '',
        twitter: '',
        facebook: ''
      }
    });
  };

  const openModal = () => {
    resetForm();
    setEditingOrg(null);
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setEditingOrg(null);
    resetForm();
  };

  if (user?.role !== 'super_admin') {
    return (
      <div className="access-denied">
        <i className="fas fa-lock"></i>
        <h2>Access Denied</h2>
        <p>You don't have permission to access this page.</p>
      </div>
    );
  }

  return (
    <div className="organization-management">
      <Link to="/super-admin" className="back-btn">
        <i className="fas fa-arrow-left"></i>
        Back to Dashboard
      </Link>
      <div className="page-header">
        <div className="header-content">
          <h1>
            <i className="fas fa-building"></i>
            Organization Management
          </h1>
          <p>Manage organizations and their configurations</p>
        </div>
        <button className="btn-primary" onClick={openModal}>
          <i className="fas fa-plus"></i>
          Add Organization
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
          Loading organizations...
        </div>
      ) : (
        <div className="organizations-grid">
          {organizations.length === 0 ? (
            <div className="empty-state">
              <i className="fas fa-building"></i>
              <h3>No Organizations Found</h3>
              <p>Create your first organization to get started</p>
              <button className="btn-primary" onClick={openModal}>
                <i className="fas fa-plus"></i>
                Create Organization
              </button>
            </div>
          ) : (
            organizations.map((org) => (
              <div key={org._id} className="organization-card">
                <div className="card-header">
                  <div className="org-logo">
                    {org.logo ? (
                      <img src={org.logo} alt={org.name} />
                    ) : (
                      <i className="fas fa-building"></i>
                    )}
                  </div>
                  <div className="org-info">
                    <h3>{org.name}</h3>
                    <span className="org-code">{org.code}</span>
                  </div>
                  <div className="org-status">
                    <span className={`status-badge ${org.isActive ? 'active' : 'inactive'}`}>
                      {org.isActive ? 'Active' : 'Inactive'}
                    </span>
                  </div>
                </div>

                <div className="card-body">
                  <div className="info-row">
                    <i className="fas fa-industry"></i>
                    <span>{org.industry || 'Not specified'}</span>
                  </div>
                  <div className="info-row">
                    <i className="fas fa-users"></i>
                    <span>{org.size || 'Not specified'}</span>
                  </div>
                  <div className="info-row">
                    <i className="fas fa-globe"></i>
                    <a href={org.website} target="_blank" rel="noopener noreferrer">
                      {org.website || 'No website'}
                    </a>
                  </div>
                  <div className="info-row">
                    <i className="fas fa-map-marker-alt"></i>
                    <span>
                      {org.address?.city ? `${org.address.city}, ${org.address.country}` : 'No address'}
                    </span>
                  </div>
                  <div className="info-row">
                    <i className="fas fa-envelope"></i>
                    <span>{org.contact?.email || 'No email'}</span>
                  </div>
                  <div className="info-row">
                    <i className="fas fa-phone"></i>
                    <span>{org.contact?.phone || 'No phone'}</span>
                  </div>
                </div>

                <div className="card-footer">
                  <button className="btn-icon" onClick={() => handleEdit(org)} title="Edit">
                    <i className="fas fa-edit"></i>
                  </button>
                  <button className="btn-icon" onClick={() => handleToggleStatus(org._id)} title="Toggle Status">
                    <i className="fas fa-power-off"></i>
                  </button>
                  <button className="btn-icon btn-danger" onClick={() => handleDelete(org._id)} title="Delete">
                    <i className="fas fa-trash"></i>
                  </button>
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
              <h2>{editingOrg ? 'Edit Organization' : 'Create Organization'}</h2>
              <button className="btn-close" onClick={closeModal}>
                <i className="fas fa-times"></i>
              </button>
            </div>

            <form onSubmit={handleSubmit} className="modal-body">
              <div className="form-section">
                <h3>Basic Information</h3>
                <div className="form-row">
                  <div className="form-group">
                    <label>Organization Name *</label>
                    <input
                      type="text"
                      name="name"
                      value={formData.name}
                      onChange={handleInputChange}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label>Organization Code *</label>
                    <input
                      type="text"
                      name="code"
                      value={formData.code}
                      onChange={handleInputChange}
                      required
                      placeholder="e.g., ABC001"
                    />
                  </div>
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label>Industry</label>
                    <select name="industry" value={formData.industry} onChange={handleInputChange}>
                      <option value="">Select Industry</option>
                      <option value="Technology">Technology</option>
                      <option value="Healthcare">Healthcare</option>
                      <option value="Finance">Finance</option>
                      <option value="Education">Education</option>
                      <option value="Retail">Retail</option>
                      <option value="Manufacturing">Manufacturing</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label>Company Size</label>
                    <select name="size" value={formData.size} onChange={handleInputChange}>
                      <option value="">Select Size</option>
                      <option value="1-10">1-10 employees</option>
                      <option value="11-50">11-50 employees</option>
                      <option value="51-200">51-200 employees</option>
                      <option value="201-500">201-500 employees</option>
                      <option value="500+">500+ employees</option>
                    </select>
                  </div>
                </div>
                <div className="form-group">
                  <label>Website</label>
                  <input
                    type="url"
                    name="website"
                    value={formData.website}
                    onChange={handleInputChange}
                    placeholder="https://example.com"
                  />
                </div>
                <div className="form-group">
                  <label>Logo URL</label>
                  <input
                    type="url"
                    name="logo"
                    value={formData.logo}
                    onChange={handleInputChange}
                    placeholder="https://example.com/logo.png"
                  />
                </div>
                <div className="form-group">
                  <label>Description</label>
                  <textarea
                    name="description"
                    value={formData.description}
                    onChange={handleInputChange}
                    rows="3"
                    placeholder="Brief description of the organization"
                  />
                </div>
              </div>

              <div className="form-section">
                <h3>Address</h3>
                <div className="form-group">
                  <label>Street Address</label>
                  <input
                    type="text"
                    name="address.street"
                    value={formData.address.street}
                    onChange={handleInputChange}
                  />
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label>City</label>
                    <input
                      type="text"
                      name="address.city"
                      value={formData.address.city}
                      onChange={handleInputChange}
                    />
                  </div>
                  <div className="form-group">
                    <label>State/Province</label>
                    <input
                      type="text"
                      name="address.state"
                      value={formData.address.state}
                      onChange={handleInputChange}
                    />
                  </div>
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label>Country</label>
                    <input
                      type="text"
                      name="address.country"
                      value={formData.address.country}
                      onChange={handleInputChange}
                    />
                  </div>
                  <div className="form-group">
                    <label>Zip Code</label>
                    <input
                      type="text"
                      name="address.zipCode"
                      value={formData.address.zipCode}
                      onChange={handleInputChange}
                    />
                  </div>
                </div>
              </div>

              <div className="form-section">
                <h3>Contact Information</h3>
                <div className="form-row">
                  <div className="form-group">
                    <label>Phone</label>
                    <input
                      type="tel"
                      name="contact.phone"
                      value={formData.contact.phone}
                      onChange={handleInputChange}
                    />
                  </div>
                  <div className="form-group">
                    <label>Email</label>
                    <input
                      type="email"
                      name="contact.email"
                      value={formData.contact.email}
                      onChange={handleInputChange}
                    />
                  </div>
                </div>
                <div className="form-group">
                  <label>Alternate Email</label>
                  <input
                    type="email"
                    name="contact.alternateEmail"
                    value={formData.contact.alternateEmail}
                    onChange={handleInputChange}
                  />
                </div>
              </div>

              <div className="form-section">
                <h3>Social Media</h3>
                <div className="form-group">
                  <label>LinkedIn</label>
                  <input
                    type="url"
                    name="socialMedia.linkedin"
                    value={formData.socialMedia.linkedin}
                    onChange={handleInputChange}
                    placeholder="https://linkedin.com/company/..."
                  />
                </div>
                <div className="form-group">
                  <label>Twitter</label>
                  <input
                    type="url"
                    name="socialMedia.twitter"
                    value={formData.socialMedia.twitter}
                    onChange={handleInputChange}
                    placeholder="https://twitter.com/..."
                  />
                </div>
                <div className="form-group">
                  <label>Facebook</label>
                  <input
                    type="url"
                    name="socialMedia.facebook"
                    value={formData.socialMedia.facebook}
                    onChange={handleInputChange}
                    placeholder="https://facebook.com/..."
                  />
                </div>
              </div>

              <div className="modal-footer">
                <button type="button" className="btn-secondary" onClick={closeModal}>
                  Cancel
                </button>
                <button type="submit" className="btn-primary">
                  <i className="fas fa-save"></i>
                  {editingOrg ? 'Update' : 'Create'} Organization
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default OrganizationManagement;
