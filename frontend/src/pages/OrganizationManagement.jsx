import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { organizationService } from '../services/organizationService';
import './OrganizationManagement.css';

const OrganizationManagement = () => {
  const { user } = useAuth();
  const [organizations, setOrganizations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [editingOrg, setEditingOrg] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [mounted, setMounted] = useState(false);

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

  useEffect(() => {
    setMounted(true);
    fetchOrganizations();
  }, []);

  const fetchOrganizations = async () => {
    try {
      setLoading(true);
      setError('');
      const response = await organizationService.getAll();
      if (response && response.data && response.data.success) {
        setOrganizations(response.data.data.organizations || response.data.data || []);
      } else {
        setOrganizations(Array.isArray(response?.data) ? response.data : []);
      }
    } catch (err) {
      console.error('Fetch organizations error:', err);
      setError('Failed to fetch organizations: ' + (err.response?.data?.error || err.message || 'Unknown error'));
      setOrganizations([]);
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    
    if (name.includes('.')) {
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
      setError(err.response?.data?.error || 'Operation failed. Please check form fields.');
    } finally {
      setSubmitting(false);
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

  const filteredOrganizations = organizations.filter(org => {
    const matchesSearch = 
      (org.name || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (org.code || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (org.industry || '').toLowerCase().includes(searchTerm.toLowerCase());

    const matchesStatus = 
      filterStatus === 'all' || 
      (filterStatus === 'active' && org.isActive) || 
      (filterStatus === 'inactive' && !org.isActive);

    return matchesSearch && matchesStatus;
  });

  if (!mounted) {
    return (
      <div className="loading">
        <i className="fas fa-spinner fa-spin"></i>
        Loading...
      </div>
    );
  }

  if (user?.role !== 'super_admin') {
    return (
      <div className="access-denied">
        <i className="fas fa-lock"></i>
        <h2>Access Denied</h2>
        <p>You don't have permission to access Organization Management.</p>
      </div>
    );
  }

  return (
    <div className="organization-management">
      <div className="page-header">
        <div className="header-content">
          <h1>
            <i className="fas fa-building"></i>
            Organization Management
          </h1>
          <p>Configure and manage multi-tenant enterprise organizations</p>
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

      {/* Filter and Search Bar */}
      <div className="filters-bar">
        <div className="search-box">
          <i className="fas fa-search"></i>
          <input
            type="text"
            placeholder="Search by organization name, code or industry..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <div className="filter-group">
          <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)}>
            <option value="all">All Status</option>
            <option value="active">Active Only</option>
            <option value="inactive">Inactive Only</option>
          </select>
        </div>
      </div>

      {loading ? (
        <div className="loading">
          <i className="fas fa-spinner fa-spin"></i>
          Loading organizations from backend...
        </div>
      ) : error && organizations.length === 0 ? (
        <div className="error-state">
          <i className="fas fa-exclamation-triangle"></i>
          <h3>Failed to Load Organizations</h3>
          <p>{error}</p>
          <button className="btn-primary" onClick={fetchOrganizations}>
            <i className="fas fa-redo"></i>
            Retry Loading
          </button>
        </div>
      ) : (
        <div className="organizations-grid">
          {filteredOrganizations.length === 0 ? (
            <div className="empty-state">
              <i className="fas fa-building"></i>
              <h3>No Organizations Found</h3>
              <p>Create your first organization to set up departments and staff.</p>
              <button className="btn-primary" onClick={openModal}>
                <i className="fas fa-plus"></i>
                Create Organization
              </button>
            </div>
          ) : (
            filteredOrganizations.map((org) => (
              <div key={org._id} className="organization-card">
                <div className="card-header">
                  <div className="org-logo">
                    {org.logo ? (
                      <img src={org.logo} alt={org.name} onError={(e) => { e.target.style.display = 'none'; e.target.nextSibling.style.display = 'flex'; }} />
                    ) : null}
                    <i className="fas fa-building" style={{ display: org.logo ? 'none' : 'flex' }}></i>
                  </div>
                  <div className="org-info">
                    <h3>{org.name}</h3>
                    <span className="org-code">{org.code}</span>
                  </div>
                  <div className="org-status">
                    <span className={`status-badge ${org.isActive ? 'active' : 'inactive'}`}>
                      <i className={`fas ${org.isActive ? 'fa-check-circle' : 'fa-minus-circle'}`}></i>
                      {org.isActive ? 'Active' : 'Inactive'}
                    </span>
                  </div>
                </div>

                <div className="card-body">
                  <div className="info-row">
                    <i className="fas fa-industry"></i>
                    <span><strong>Industry:</strong> {org.industry || 'Not specified'}</span>
                  </div>
                  <div className="info-row">
                    <i className="fas fa-users"></i>
                    <span><strong>Size:</strong> {org.size ? `${org.size} employees` : 'Not specified'}</span>
                  </div>
                  <div className="info-row">
                    <i className="fas fa-globe"></i>
                    {org.website ? (
                      <a href={org.website.startsWith('http') ? org.website : `https://${org.website}`} target="_blank" rel="noopener noreferrer">
                        {org.website}
                      </a>
                    ) : (
                      <span>No website</span>
                    )}
                  </div>
                  <div className="info-row">
                    <i className="fas fa-map-marker-alt"></i>
                    <span>
                      {org.address?.city || org.address?.country
                        ? `${org.address?.city || ''}${org.address?.city && org.address?.country ? ', ' : ''}${org.address?.country || ''}`
                        : 'No location provided'}
                    </span>
                  </div>
                  <div className="info-row">
                    <i className="fas fa-envelope"></i>
                    <span>{org.contact?.email || 'No contact email'}</span>
                  </div>
                  <div className="info-row">
                    <i className="fas fa-phone"></i>
                    <span>{org.contact?.phone || 'No phone number'}</span>
                  </div>
                </div>

                <div className="card-footer">
                  <button className="btn-icon" onClick={() => handleEdit(org)} title="Edit Organization">
                    <i className="fas fa-edit"></i>
                  </button>
                  <button 
                    className={`btn-icon ${org.isActive ? 'btn-warning' : 'btn-success'}`} 
                    onClick={() => handleToggleStatus(org._id)} 
                    title={org.isActive ? 'Deactivate' : 'Activate'}
                  >
                    <i className={`fas ${org.isActive ? 'fa-pause' : 'fa-play'}`}></i>
                  </button>
                  <button className="btn-icon btn-danger" onClick={() => handleDelete(org._id)} title="Delete Organization">
                    <i className="fas fa-trash"></i>
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* Redesigned Glassmorphism Backdrop Blur Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={closeModal}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div className="header-title">
                <i className={`fas ${editingOrg ? 'fa-edit' : 'fa-plus-circle'}`}></i>
                <h2>{editingOrg ? 'Edit Organization' : 'Create Organization'}</h2>
              </div>
              <button className="btn-close" onClick={closeModal}>
                <i className="fas fa-times"></i>
              </button>
            </div>

            <form onSubmit={handleSubmit} className="modal-body">
              {/* Basic Info Section */}
              <div className="form-section">
                <div className="section-title">
                  <i className="fas fa-info-circle"></i>
                  <span>Basic Information</span>
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label>Organization Name *</label>
                    <input
                      type="text"
                      name="name"
                      value={formData.name}
                      onChange={handleInputChange}
                      required
                      placeholder="e.g. Acme Corporation"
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
                      placeholder="e.g. ACME01"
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

                <div className="form-row">
                  <div className="form-group">
                    <label>Website URL</label>
                    <input
                      type="url"
                      name="website"
                      value={formData.website}
                      onChange={handleInputChange}
                      placeholder="https://acme.com"
                    />
                  </div>
                  <div className="form-group">
                    <label>Logo Image URL</label>
                    <input
                      type="url"
                      name="logo"
                      value={formData.logo}
                      onChange={handleInputChange}
                      placeholder="https://example.com/logo.png"
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label>Description</label>
                  <textarea
                    name="description"
                    value={formData.description}
                    onChange={handleInputChange}
                    rows="3"
                    placeholder="Brief description of the organization and primary operational goals"
                  />
                </div>
              </div>

              {/* Address Section */}
              <div className="form-section">
                <div className="section-title">
                  <i className="fas fa-map-marker-alt"></i>
                  <span>Location & Address</span>
                </div>
                <div className="form-group">
                  <label>Street Address</label>
                  <input
                    type="text"
                    name="address.street"
                    value={formData.address.street}
                    onChange={handleInputChange}
                    placeholder="123 Corporate Blvd"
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
                      placeholder="San Francisco"
                    />
                  </div>
                  <div className="form-group">
                    <label>State / Province</label>
                    <input
                      type="text"
                      name="address.state"
                      value={formData.address.state}
                      onChange={handleInputChange}
                      placeholder="California"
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
                      placeholder="USA"
                    />
                  </div>
                  <div className="form-group">
                    <label>Zip Code</label>
                    <input
                      type="text"
                      name="address.zipCode"
                      value={formData.address.zipCode}
                      onChange={handleInputChange}
                      placeholder="94105"
                    />
                  </div>
                </div>
              </div>

              {/* Contact Information */}
              <div className="form-section">
                <div className="section-title">
                  <i className="fas fa-envelope"></i>
                  <span>Contact Information</span>
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label>Primary Phone</label>
                    <input
                      type="tel"
                      name="contact.phone"
                      value={formData.contact.phone}
                      onChange={handleInputChange}
                      placeholder="+1 (555) 000-0000"
                    />
                  </div>
                  <div className="form-group">
                    <label>Primary Email</label>
                    <input
                      type="email"
                      name="contact.email"
                      value={formData.contact.email}
                      onChange={handleInputChange}
                      placeholder="info@acme.com"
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
                    placeholder="support@acme.com"
                  />
                </div>
              </div>

              {/* Social Media Links */}
              <div className="form-section">
                <div className="section-title">
                  <i className="fas fa-share-alt"></i>
                  <span>Social Media Links</span>
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label>LinkedIn</label>
                    <input
                      type="url"
                      name="socialMedia.linkedin"
                      value={formData.socialMedia.linkedin}
                      onChange={handleInputChange}
                      placeholder="https://linkedin.com/company/acme"
                    />
                  </div>
                  <div className="form-group">
                    <label>Twitter / X</label>
                    <input
                      type="url"
                      name="socialMedia.twitter"
                      value={formData.socialMedia.twitter}
                      onChange={handleInputChange}
                      placeholder="https://twitter.com/acme"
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
                      {editingOrg ? 'Update Organization' : 'Create Organization'}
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

export default OrganizationManagement;
