import React, { useState, useEffect, useMemo } from 'react';
import { useAuth } from '../../../context/AuthContext';
import { useTheme } from '../../../context/ThemeContext';
import companyAdminService from '../../../services/companyAdminService';
import NotificationBell from '../../../components/NotificationBell';
import { 
  Building2, 
  Users, 
  UserCheck, 
  Network, 
  MapPin, 
  Clock, 
  ShieldCheck, 
  Key, 
  Plus, 
  Edit3, 
  CheckCircle, 
  XCircle, 
  Trash2, 
  RefreshCw, 
  ExternalLink,
  Crown,
  Lock,
  Mail,
  Phone,
  Globe,
  Sparkles
} from 'lucide-react';
import './CompanyAdminDashboard.css';

// Embedded Sub-views
import DepartmentManagement from '../../DepartmentManagement';
import BranchManagement from '../../BranchManagement';
import DesignationManagement from '../../DesignationManagement';
import ShiftManagement from '../../ShiftManagement';
import UserProfileManagement from '../../UserProfileManagement';
import UserAvatar from '../../../components/UserAvatar';

const CompanyAdminDashboard = () => {
  const { user, logout } = useAuth();
  const { isDark, toggleTheme } = useTheme();

  const [activeTab, setActiveTab] = useState('overview'); // overview, users, profile, structure, subscription
  const [structureSubTab, setStructureSubTab] = useState('departments'); // departments, branches, designations, shifts

  const [overviewData, setOverviewData] = useState(null);
  const [usersList, setUsersList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);
  const [successMsg, setSuccessMsg] = useState(null);

  // Modals
  const [showCreateUserModal, setShowCreateUserModal] = useState(false);
  const [showResetPasswordModal, setShowResetPasswordModal] = useState(false);
  const [selectedUserForPassword, setSelectedUserForPassword] = useState(null);

  // Form States
  const [newUserForm, setNewUserForm] = useState({
    name: '',
    email: '',
    password: 'Password123!',
    role: 'hr_manager',
    departmentId: ''
  });

  const [newPasswordValue, setNewPasswordValue] = useState('');

  // Profile Edit State
  const [profileForm, setProfileForm] = useState({
    name: '',
    legalName: '',
    industry: '',
    description: '',
    contact: { phone: '', email: '', website: '' },
    address: { street: '', city: '', state: '', country: 'Pakistan' }
  });
  const [profileSaving, setProfileSaving] = useState(false);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setRefreshing(true);
      setError(null);

      const [overviewRes, usersRes] = await Promise.all([
        companyAdminService.getOverview(),
        companyAdminService.getUsers()
      ]);

      if (overviewRes.success) {
        setOverviewData(overviewRes.data);
        const org = overviewRes.data.organization;
        setProfileForm({
          name: org.name || '',
          legalName: org.legalName || '',
          industry: org.industry || '',
          description: org.description || '',
          contact: {
            phone: org.contact?.phone || '',
            email: org.contact?.email || '',
            website: org.contact?.website || ''
          },
          address: {
            street: org.address?.street || '',
            city: org.address?.city || '',
            state: org.address?.state || '',
            country: org.address?.country || 'Pakistan'
          }
        });
      }

      if (usersRes.success) {
        setUsersList(usersRes.users);
      }

    } catch (err) {
      console.error('Error loading Company Admin Dashboard:', err);
      setError(err.response?.data?.error || err.message || 'Failed to load company dashboard data');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const handleCreateUser = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);
      const res = await companyAdminService.createUser(newUserForm);
      if (res.success) {
        setSuccessMsg(`User '${res.user.name}' (${res.user.role}) created successfully!`);
        setShowCreateUserModal(false);
        setNewUserForm({
          name: '',
          email: '',
          password: 'Password123!',
          role: 'hr_manager',
          departmentId: ''
        });
        await fetchDashboardData();
        setTimeout(() => setSuccessMsg(null), 4000);
      }
    } catch (err) {
      setError(err.response?.data?.error || err.message || 'Failed to create user');
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    if (!selectedUserForPassword || !newPasswordValue) return;

    try {
      setLoading(true);
      const res = await companyAdminService.resetPassword(selectedUserForPassword._id, newPasswordValue);
      if (res.success) {
        setSuccessMsg(res.message || 'Password reset successfully');
        setShowResetPasswordModal(false);
        setSelectedUserForPassword(null);
        setNewPasswordValue('');
        setTimeout(() => setSuccessMsg(null), 4000);
      }
    } catch (err) {
      setError(err.response?.data?.error || err.message || 'Failed to reset password');
    } finally {
      setLoading(false);
    }
  };

  const handleToggleStatus = async (userItem) => {
    try {
      const res = await companyAdminService.toggleStatus(userItem._id);
      if (res.success) {
        setSuccessMsg(res.message);
        await fetchDashboardData();
        setTimeout(() => setSuccessMsg(null), 3000);
      }
    } catch (err) {
      setError(err.response?.data?.error || err.message || 'Failed to update user status');
    }
  };

  const handleDeleteUser = async (userItem) => {
    if (!window.confirm(`Are you sure you want to delete '${userItem.name}'?`)) return;
    try {
      const res = await companyAdminService.deleteUser(userItem._id);
      if (res.success) {
        setSuccessMsg(res.message);
        await fetchDashboardData();
        setTimeout(() => setSuccessMsg(null), 3000);
      }
    } catch (err) {
      setError(err.response?.data?.error || err.message || 'Failed to delete user');
    }
  };

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    try {
      setProfileSaving(true);
      const res = await companyAdminService.updateProfile(profileForm);
      if (res.success) {
        setSuccessMsg('Company Profile updated successfully!');
        await fetchDashboardData();
        setTimeout(() => setSuccessMsg(null), 4000);
      }
    } catch (err) {
      setError(err.response?.data?.error || err.message || 'Failed to update profile');
    } finally {
      setProfileSaving(false);
    }
  };

  const org = overviewData?.organization;
  const sub = overviewData?.subscription;
  const counts = overviewData?.counts;

  return (
    <div className={`company-admin-layout ${isDark ? 'dark-mode' : 'light-mode'}`}>
      
      {/* Top Navigation Bar */}
      <header className="ca-topbar">
        <div className="ca-topbar-left">
          <div className="ca-brand-pill">
            <Building2 className="brand-icon" size={20} />
            <span className="brand-name">{org?.name || 'Company Portal'}</span>
            <span className="tenant-code-badge">{org?.code || 'TENANT'}</span>
          </div>

          <div className="ca-role-indicator">
            <ShieldCheck size={16} />
            <span>COMPANY SUPER ADMIN</span>
          </div>
        </div>

        <div className="ca-topbar-right">
          {/* Live Subscription Pill */}
          {sub && (
            <div className={`ca-license-pill ${sub.status}`}>
              <Crown size={15} className="crown-icon" />
              <span className="plan-name">{sub.plan.toUpperCase()}</span>
              <span className="seat-counter">
                {sub.usedEmployees} / {sub.maxEmployees} Seats
              </span>
              <span className={`status-dot ${sub.status}`}></span>
            </div>
          )}

          <NotificationBell />

          <button 
            className="ca-icon-btn" 
            onClick={toggleTheme} 
            title={isDark ? "Switch to Light Mode" : "Switch to Dark Mode"}
          >
            {isDark ? '☀️' : '🌙'}
          </button>

          <button 
            className="ca-icon-btn refresh-btn" 
            onClick={fetchDashboardData} 
            disabled={refreshing}
            title="Refresh Data"
          >
            <RefreshCw size={16} className={refreshing ? 'fa-spin' : ''} />
          </button>

          <div 
            className="ca-user-profile-badge"
            onClick={() => setActiveTab('my-profile')}
            style={{ cursor: 'pointer' }}
            title="Click to view and update your profile & password"
          >
            <div className="ca-avatar">
              {user?.avatar ? (
                <img 
                  src={user.avatar} 
                  alt={user.name} 
                  style={{ width: '100%', height: '100%', borderRadius: '9px', objectFit: 'cover' }} 
                />
              ) : (
                <span>{user?.name ? user.name.substring(0, 2).toUpperCase() : 'CA'}</span>
              )}
            </div>
            <div className="ca-user-text">
              <span className="ca-user-name">{user?.name || 'Company Admin'}</span>
              <span className="ca-user-sub">Managing Owner</span>
            </div>
            <button className="ca-logout-btn" onClick={(e) => { e.stopPropagation(); logout(); }} title="Sign Out">
              <XCircle size={18} />
            </button>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <div className="ca-main-container">
        
        {/* Navigation Tabs Bar */}
        <div className="ca-nav-tabs">
          <button 
            className={`ca-tab-btn ${activeTab === 'overview' ? 'active' : ''}`}
            onClick={() => setActiveTab('overview')}
          >
            <Building2 size={16} />
            <span>Company Overview</span>
          </button>

          <button 
            className={`ca-tab-btn ${activeTab === 'users' ? 'active' : ''}`}
            onClick={() => setActiveTab('users')}
          >
            <Users size={16} />
            <span>HR & User Management</span>
            <span className="badge-pill">{usersList.length}</span>
          </button>

          <button 
            className={`ca-tab-btn ${activeTab === 'profile' ? 'active' : ''}`}
            onClick={() => setActiveTab('profile')}
          >
            <Edit3 size={16} />
            <span>Company Profile & Branding</span>
          </button>

          <button 
            className={`ca-tab-btn ${activeTab === 'structure' ? 'active' : ''}`}
            onClick={() => setActiveTab('structure')}
          >
            <Network size={16} />
            <span>Organization Hierarchy</span>
          </button>

          <button 
            className={`ca-tab-btn ${activeTab === 'my-profile' ? 'active' : ''}`}
            onClick={() => setActiveTab('my-profile')}
          >
            <UserCheck size={16} />
            <span>My Profile & Password</span>
          </button>
        </div>

        {/* Global Notifications */}
        {successMsg && (
          <div className="ca-alert success">
            <CheckCircle size={18} />
            <span>{successMsg}</span>
          </div>
        )}
        {error && (
          <div className="ca-alert error">
            <XCircle size={18} />
            <span>{error}</span>
            <button className="close-alert-btn" onClick={() => setError(null)}>×</button>
          </div>
        )}

        {/* Dynamic Tab Views */}
        {activeTab === 'overview' && (
          <div className="ca-tab-view overview-view">
            
            {/* Hero Company Card */}
            <div className="ca-hero-card">
              <div className="hero-left">
                <div className="hero-icon-box">
                  <Crown size={32} />
                </div>
                <div>
                  <h1>{org?.name || 'Company Administration Command'}</h1>
                  <p>{org?.legalName || org?.name} • Industry: {org?.industry || 'General Enterprise'} • Code: <strong>{org?.code}</strong></p>
                  <div className="hero-tags">
                    <span className="hero-tag"><ShieldCheck size={13} /> Multi-Tenant Row Isolated</span>
                    <span className="hero-tag"><Crown size={13} /> {sub?.plan.toUpperCase()} TIER</span>
                    <span className="hero-tag"><Users size={13} /> {sub?.usedEmployees} Active Seats Used</span>
                  </div>
                </div>
              </div>

              <div className="hero-right-actions">
                <button 
                  className="ca-btn-primary"
                  onClick={() => {
                    setNewUserForm({
                      name: '',
                      email: '',
                      password: 'Password123!',
                      role: 'hr_manager',
                      departmentId: ''
                    });
                    setShowCreateUserModal(true);
                  }}
                >
                  <Plus size={16} />
                  <span>Create HR Manager</span>
                </button>

                <button 
                  className="ca-btn-outline"
                  onClick={() => setActiveTab('profile')}
                >
                  <Edit3 size={16} />
                  <span>Edit Company Details</span>
                </button>
              </div>
            </div>

            {/* KPI Cards Grid */}
            <div className="ca-stats-grid">
              <div className="ca-kpi-card">
                <div className="kpi-icon-wrap blue">
                  <Users size={22} />
                </div>
                <div className="kpi-info">
                  <span className="kpi-label">Workforce Employees</span>
                  <div className="kpi-value-row">
                    <span className="kpi-value">{counts?.employees || 0}</span>
                    <span className="kpi-sub">/ {sub?.maxEmployees} Limit</span>
                  </div>
                  <div className="kpi-progress-bar">
                    <div 
                      className="progress-fill" 
                      style={{ width: `${Math.min(100, Number(sub?.seatUtilizationRate || 0))}%` }}
                    ></div>
                  </div>
                </div>
              </div>

              <div className="ca-kpi-card" onClick={() => setActiveTab('users')}>
                <div className="kpi-icon-wrap purple">
                  <UserCheck size={22} />
                </div>
                <div className="kpi-info">
                  <span className="kpi-label">Active HR Managers</span>
                  <div className="kpi-value-row">
                    <span className="kpi-value">{counts?.hrManagers || 0}</span>
                    <span className="kpi-sub">Operating HR</span>
                  </div>
                  <span className="kpi-hint">Manage credentials & access &rarr;</span>
                </div>
              </div>

              <div className="ca-kpi-card" onClick={() => { setActiveTab('structure'); setStructureSubTab('departments'); }}>
                <div className="kpi-icon-wrap emerald">
                  <Network size={22} />
                </div>
                <div className="kpi-info">
                  <span className="kpi-label">Departments</span>
                  <div className="kpi-value-row">
                    <span className="kpi-value">{counts?.departments || 0}</span>
                    <span className="kpi-sub">Units</span>
                  </div>
                  <span className="kpi-hint">Configure divisions &rarr;</span>
                </div>
              </div>

              <div className="ca-kpi-card" onClick={() => { setActiveTab('structure'); setStructureSubTab('branches'); }}>
                <div className="kpi-icon-wrap amber">
                  <MapPin size={22} />
                </div>
                <div className="kpi-info">
                  <span className="kpi-label">Office Branches</span>
                  <div className="kpi-value-row">
                    <span className="kpi-value">{counts?.branches || 0}</span>
                    <span className="kpi-sub">Sites</span>
                  </div>
                  <span className="kpi-hint">HQ & regional hubs &rarr;</span>
                </div>
              </div>
            </div>

            {/* Quick Management Panel */}
            <div className="ca-quick-summary-box">
              <div className="summary-col">
                <h3><ShieldCheck size={18} /> Company Super Admin Responsibilities</h3>
                <ul>
                  <li><strong>Setup Company Identity:</strong> Define company name, address, contact, and structure.</li>
                  <li><strong>Create & Delegate to HR:</strong> You create the <strong>HR Manager</strong> account with custom email and password.</li>
                  <li><strong>Independent Tenant Operation:</strong> The HR Manager logs into their own dashboard to onboard employees, register facial biometrics, and calculate payroll.</li>
                  <li><strong>Seat License Guard:</strong> You have an active license for up to <strong>{sub?.maxEmployees} seats</strong>.</li>
                </ul>
              </div>

              <div className="summary-col subscription-card">
                <h3><Crown size={18} /> Commercial SaaS License</h3>
                <div className="sub-detail-row">
                  <span>Current Tier:</span>
                  <strong>{sub?.plan.toUpperCase()} PLAN</strong>
                </div>
                <div className="sub-detail-row">
                  <span>Monthly Rate:</span>
                  <strong>PKR {sub?.pricePKR?.toLocaleString()} / month</strong>
                </div>
                <div className="sub-detail-row">
                  <span>Seat Utilization:</span>
                  <strong>{sub?.seatUtilizationRate}% ({sub?.availableEmployees} Seats Available)</strong>
                </div>
                <div className="sub-detail-row">
                  <span>License Status:</span>
                  <span className={`status-chip ${sub?.status}`}>{sub?.status?.toUpperCase()}</span>
                </div>
              </div>
            </div>

          </div>
        )}

        {/* Tab 2: HR & User Management Studio */}
        {activeTab === 'users' && (
          <div className="ca-tab-view users-view">
            <div className="view-header-row">
              <div>
                <h2>Company Leadership & User Accounts</h2>
                <p>Create and govern your HR Managers, departmental leads, and staff accounts. Company Super Admin controls passwords and active status.</p>
              </div>

              <button 
                className="ca-btn-primary"
                onClick={() => {
                  setNewUserForm({
                    name: '',
                    email: '',
                    password: 'Password123!',
                    role: 'hr_manager',
                    departmentId: ''
                  });
                  setShowCreateUserModal(true);
                }}
              >
                <Plus size={16} />
                <span>Create HR Manager / User</span>
              </button>
            </div>

            <div className="ca-table-card">
              <table className="ca-data-table">
                <thead>
                  <tr>
                    <th>User</th>
                    <th>Email Address</th>
                    <th>Role Assigned</th>
                    <th>Department</th>
                    <th>Account Status</th>
                    <th>Last Active</th>
                    <th style={{ textAlign: 'right' }}>Administrative Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {usersList.map((item) => (
                    <tr key={item._id}>
                      <td>
                        <div className="user-name-cell" style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                          <UserAvatar
                            src={item.avatar}
                            name={item.name}
                            size="sm"
                            shape="rounded"
                          />
                          <span className="user-bold-name">{item.name}</span>
                        </div>
                      </td>
                      <td>
                        <span className="user-email-text">{item.email}</span>
                      </td>
                      <td>
                        <span className={`role-badge ${item.role}`}>
                          {item.role === 'company_admin' ? 'Company Super Admin' : 
                           item.role === 'hr_manager' ? 'HR Manager' : 
                           item.role === 'employee' ? 'Employee' : item.role}
                        </span>
                      </td>
                      <td>
                        <span className="dept-pill">{item.department?.name || 'General Org'}</span>
                      </td>
                      <td>
                        <span className={`status-pill ${item.isActive ? 'active' : 'suspended'}`}>
                          {item.isActive ? 'Active' : 'Suspended'}
                        </span>
                      </td>
                      <td>
                        <span className="time-text">
                          {item.lastLogin ? new Date(item.lastLogin).toLocaleDateString() : 'Never'}
                        </span>
                      </td>
                      <td style={{ textAlign: 'right' }}>
                        <div className="action-buttons-wrap">
                          <button 
                            className="action-btn key-btn"
                            title="Reset User Password"
                            onClick={() => {
                              setSelectedUserForPassword(item);
                              setNewPasswordValue('');
                              setShowResetPasswordModal(true);
                            }}
                          >
                            <Key size={14} />
                            <span>Password</span>
                          </button>

                          {item._id !== user?.userId && (
                            <>
                              <button 
                                className={`action-btn toggle-btn ${item.isActive ? 'deactivate' : 'activate'}`}
                                title={item.isActive ? 'Suspend User' : 'Activate User'}
                                onClick={() => handleToggleStatus(item)}
                              >
                                {item.isActive ? <XCircle size={14} /> : <CheckCircle size={14} />}
                                <span>{item.isActive ? 'Suspend' : 'Activate'}</span>
                              </button>

                              <button 
                                className="action-btn delete-btn"
                                title="Delete User"
                                onClick={() => handleDeleteUser(item)}
                              >
                                <Trash2 size={14} />
                              </button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                  {usersList.length === 0 && (
                    <tr>
                      <td colSpan="7" className="empty-row">
                        No user accounts found. Click "Create HR Manager" to get started.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Tab 3: Company Profile & Settings */}
        {activeTab === 'profile' && (
          <div className="ca-tab-view profile-view">
            <div className="view-header-row">
              <div>
                <h2>Company Profile & Branding</h2>
                <p>Customize your organization details, official addresses, and communication channels.</p>
              </div>
            </div>

            <form className="ca-form-card" onSubmit={handleUpdateProfile}>
              <div className="form-section-title">
                <Building2 size={18} />
                <span>Primary Legal Identity</span>
              </div>

              <div className="form-grid-2">
                <div className="form-group">
                  <label>Company Trading Name *</label>
                  <input 
                    type="text" 
                    value={profileForm.name} 
                    onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })}
                    required
                  />
                </div>

                <div className="form-group">
                  <label>Legal Registered Name</label>
                  <input 
                    type="text" 
                    value={profileForm.legalName} 
                    onChange={(e) => setProfileForm({ ...profileForm, legalName: e.target.value })}
                  />
                </div>

                <div className="form-group">
                  <label>Industry Vertical</label>
                  <input 
                    type="text" 
                    value={profileForm.industry} 
                    onChange={(e) => setProfileForm({ ...profileForm, industry: e.target.value })}
                  />
                </div>

                <div className="form-group">
                  <label>Company Bio / Description</label>
                  <input 
                    type="text" 
                    value={profileForm.description} 
                    onChange={(e) => setProfileForm({ ...profileForm, description: e.target.value })}
                  />
                </div>
              </div>

              <div className="form-section-title" style={{ marginTop: '24px' }}>
                <Mail size={18} />
                <span>Official Contact Channels</span>
              </div>

              <div className="form-grid-3">
                <div className="form-group">
                  <label>Official Contact Email</label>
                  <input 
                    type="email" 
                    value={profileForm.contact.email} 
                    onChange={(e) => setProfileForm({ 
                      ...profileForm, 
                      contact: { ...profileForm.contact, email: e.target.value } 
                    })}
                  />
                </div>

                <div className="form-group">
                  <label>Official Phone Number</label>
                  <input 
                    type="text" 
                    value={profileForm.contact.phone} 
                    onChange={(e) => setProfileForm({ 
                      ...profileForm, 
                      contact: { ...profileForm.contact, phone: e.target.value } 
                    })}
                  />
                </div>

                <div className="form-group">
                  <label>Company Website</label>
                  <input 
                    type="url" 
                    value={profileForm.contact.website} 
                    onChange={(e) => setProfileForm({ 
                      ...profileForm, 
                      contact: { ...profileForm.contact, website: e.target.value } 
                    })}
                  />
                </div>
              </div>

              <div className="form-section-title" style={{ marginTop: '24px' }}>
                <MapPin size={18} />
                <span>Headquarters Physical Address</span>
              </div>

              <div className="form-grid-3">
                <div className="form-group">
                  <label>Street Address</label>
                  <input 
                    type="text" 
                    value={profileForm.address.street} 
                    onChange={(e) => setProfileForm({ 
                      ...profileForm, 
                      address: { ...profileForm.address, street: e.target.value } 
                    })}
                  />
                </div>

                <div className="form-group">
                  <label>City</label>
                  <input 
                    type="text" 
                    value={profileForm.address.city} 
                    onChange={(e) => setProfileForm({ 
                      ...profileForm, 
                      address: { ...profileForm.address, city: e.target.value } 
                    })}
                  />
                </div>

                <div className="form-group">
                  <label>State / Province</label>
                  <input 
                    type="text" 
                    value={profileForm.address.state} 
                    onChange={(e) => setProfileForm({ 
                      ...profileForm, 
                      address: { ...profileForm.address, state: e.target.value } 
                    })}
                  />
                </div>
              </div>

              <div className="form-actions-bar">
                <button 
                  type="submit" 
                  className="ca-btn-primary" 
                  disabled={profileSaving}
                >
                  <CheckCircle size={16} />
                  <span>{profileSaving ? 'Saving Changes...' : 'Save Company Profile'}</span>
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Tab 4: Organization Structure Sub-views */}
        {activeTab === 'structure' && (
          <div className="ca-tab-view structure-view">
            <div className="structure-nav-row">
              <button 
                className={`sub-nav-btn ${structureSubTab === 'departments' ? 'active' : ''}`}
                onClick={() => setStructureSubTab('departments')}
              >
                <Network size={16} />
                <span>Departments</span>
              </button>

              <button 
                className={`sub-nav-btn ${structureSubTab === 'branches' ? 'active' : ''}`}
                onClick={() => setStructureSubTab('branches')}
              >
                <MapPin size={16} />
                <span>Branches</span>
              </button>

              <button 
                className={`sub-nav-btn ${structureSubTab === 'designations' ? 'active' : ''}`}
                onClick={() => setStructureSubTab('designations')}
              >
                <Users size={16} />
                <span>Designations</span>
              </button>

              <button 
                className={`sub-nav-btn ${structureSubTab === 'shifts' ? 'active' : ''}`}
                onClick={() => setStructureSubTab('shifts')}
              >
                <Clock size={16} />
                <span>Work Shifts</span>
              </button>
            </div>

            <div className="structure-embedded-wrap">
              {structureSubTab === 'departments' && <DepartmentManagement />}
              {structureSubTab === 'branches' && <BranchManagement />}
              {structureSubTab === 'designations' && <DesignationManagement />}
              {structureSubTab === 'shifts' && <ShiftManagement />}
            </div>
          </div>
        )}

        {/* Tab 5: My Personal Profile & Password */}
        {activeTab === 'my-profile' && (
          <div className="ca-tab-view my-profile-view">
            <UserProfileManagement />
          </div>
        )}

      </div>

      {/* MODAL 1: Create HR Manager / User Modal */}
      {showCreateUserModal && (
        <div className="ca-modal-overlay">
          <div className="ca-modal-card">
            <div className="modal-header">
              <div className="modal-title-wrap">
                <div className="modal-icon-box">
                  <UserCheck size={22} />
                </div>
                <div>
                  <h3>Create Company User / HR Manager</h3>
                  <p>Assign email, role, and temporary password for this tenant.</p>
                </div>
              </div>
              <button className="modal-close-btn" onClick={() => setShowCreateUserModal(false)}>×</button>
            </div>

            <form onSubmit={handleCreateUser} className="modal-form">
              <div className="form-group">
                <label>Account Role *</label>
                <select 
                  value={newUserForm.role}
                  onChange={(e) => setNewUserForm({ ...newUserForm, role: e.target.value })}
                  required
                >
                  <option value="hr_manager">HR Manager (Full HR & Attendance Operations)</option>
                  <option value="dept_manager">Department Manager (Team Oversight)</option>
                  <option value="employee">Employee (Self-Service Portal)</option>
                </select>
                <span className="form-hint">
                  {newUserForm.role === 'hr_manager' 
                    ? '💡 HR Manager will have authority to onboard employees, take face attendance, and process payroll.'
                    : 'Standard user access within your organization.'}
                </span>
              </div>

              <div className="form-group">
                <label>Full Name *</label>
                <input 
                  type="text" 
                  placeholder="e.g. Ayesha Malik"
                  value={newUserForm.name}
                  onChange={(e) => setNewUserForm({ ...newUserForm, name: e.target.value })}
                  required
                />
              </div>

              <div className="form-group">
                <label>Email Address *</label>
                <input 
                  type="email" 
                  placeholder="e.g. hr@yourcompany.com"
                  value={newUserForm.email}
                  onChange={(e) => setNewUserForm({ ...newUserForm, email: e.target.value })}
                  required
                />
              </div>

              <div className="form-group">
                <label>Initial Login Password *</label>
                <input 
                  type="text" 
                  placeholder="Password123!"
                  value={newUserForm.password}
                  onChange={(e) => setNewUserForm({ ...newUserForm, password: e.target.value })}
                  required
                />
                <span className="form-hint">Share this password with the user. They can log in immediately.</span>
              </div>

              <div className="modal-actions-row">
                <button type="button" className="btn-cancel" onClick={() => setShowCreateUserModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="ca-btn-primary">
                  <CheckCircle size={16} />
                  <span>Create Account</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 2: Reset User Password Modal */}
      {showResetPasswordModal && selectedUserForPassword && (
        <div className="ca-modal-overlay">
          <div className="ca-modal-card">
            <div className="modal-header">
              <div className="modal-title-wrap">
                <div className="modal-icon-box" style={{ background: '#EEF2FF', color: '#4F46E5' }}>
                  <Key size={22} />
                </div>
                <div>
                  <h3>Reset Password</h3>
                  <p>Update password for <strong>{selectedUserForPassword.name}</strong> ({selectedUserForPassword.email})</p>
                </div>
              </div>
              <button className="modal-close-btn" onClick={() => setShowResetPasswordModal(false)}>×</button>
            </div>

            <form onSubmit={handleResetPassword} className="modal-form">
              <div className="form-group">
                <label>New Password *</label>
                <input 
                  type="text" 
                  placeholder="Enter new secure password (min 6 chars)"
                  value={newPasswordValue}
                  onChange={(e) => setNewPasswordValue(e.target.value)}
                  required
                  autoFocus
                />
              </div>

              <div className="modal-actions-row">
                <button type="button" className="btn-cancel" onClick={() => setShowResetPasswordModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="ca-btn-primary">
                  <Key size={16} />
                  <span>Update Password</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};

export default CompanyAdminDashboard;
