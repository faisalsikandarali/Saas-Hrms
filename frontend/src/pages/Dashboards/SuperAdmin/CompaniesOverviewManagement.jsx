import React, { useState, useEffect } from 'react';
import saasService from '../../../services/saasService';
import subscriptionService from '../../../services/subscriptionService';
import UserAvatar from '../../../components/UserAvatar';
import {
  Building2,
  Users,
  Network,
  MapPin,
  Clock,
  Crown,
  ShieldCheck,
  Plus,
  Search,
  ExternalLink,
  ChevronDown,
  ChevronUp,
  Key,
  Mail,
  Phone,
  CheckCircle,
  XCircle,
  Copy,
  Sparkles,
  RefreshCw,
  AlertCircle
} from 'lucide-react';
import './CompaniesOverviewManagement.css';

const CompaniesOverviewManagement = () => {
  const [data, setData] = useState({ telemetry: {}, companies: [] });
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedCompanyId, setExpandedCompanyId] = useState(null);

  // Register Modal
  const [showRegisterModal, setShowRegisterModal] = useState(false);
  const [registerForm, setRegisterForm] = useState({
    companyName: '',
    adminName: '',
    adminEmail: '',
    adminPassword: 'Password123!',
    phone: '',
    plan: 'growth',
    industry: 'Enterprise Software',
    city: 'Lahore'
  });
  const [registering, setRegistering] = useState(false);
  const [registeredResult, setRegisteredResult] = useState(null);

  // Upgrade Plan Modal
  const [showUpgradeModal, setShowUpgradeModal] = useState(false);
  const [selectedOrgForUpgrade, setSelectedOrgForUpgrade] = useState(null);
  const [targetPlan, setTargetPlan] = useState('growth');
  const [upgrading, setUpgrading] = useState(false);

  const [notification, setNotification] = useState(null);

  useEffect(() => {
    fetchOverview();
  }, []);

  const fetchOverview = async () => {
    try {
      setRefreshing(true);
      const res = await saasService.getCompaniesOverview();
      if (res.success) {
        setData(res);
      }
    } catch (err) {
      console.error('Error fetching companies overview:', err);
      showNotification('error', err.response?.data?.error || err.message || 'Failed to fetch companies');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const showNotification = (type, message) => {
    setNotification({ type, message });
    setTimeout(() => setNotification(null), 4000);
  };

  const handleRegisterCompany = async (e) => {
    e.preventDefault();
    try {
      setRegistering(true);
      const res = await saasService.registerCompany(registerForm);
      if (res.success) {
        setRegisteredResult(res);
        showNotification('success', `Company '${res.company.name}' registered successfully!`);
        await fetchOverview();
      }
    } catch (err) {
      showNotification('error', err.response?.data?.error || err.message || 'Registration failed');
    } finally {
      setRegistering(false);
    }
  };

  const handleToggleSubscriptionStatus = async (orgId, currentStatus) => {
    const nextStatus = currentStatus === 'active' ? 'suspended' : 'active';
    try {
      const res = await subscriptionService.updateStatus(orgId, nextStatus, 'SaaS Admin Override');
      if (res.success) {
        showNotification('success', `Subscription status changed to ${nextStatus.toUpperCase()}`);
        await fetchOverview();
      }
    } catch (err) {
      showNotification('error', err.response?.data?.error || err.message || 'Status update failed');
    }
  };

  const handleUpgradePlan = async (e) => {
    e.preventDefault();
    if (!selectedOrgForUpgrade) return;
    try {
      setUpgrading(true);
      const res = await subscriptionService.upgradePlan(selectedOrgForUpgrade._id, targetPlan);
      if (res.success) {
        showNotification('success', `Company upgraded to ${targetPlan.toUpperCase()} tier!`);
        setShowUpgradeModal(false);
        setSelectedOrgForUpgrade(null);
        await fetchOverview();
      }
    } catch (err) {
      showNotification('error', err.response?.data?.error || err.message || 'Upgrade failed');
    } finally {
      setUpgrading(false);
    }
  };

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
    showNotification('success', 'Credentials copied to clipboard!');
  };

  const filteredCompanies = (data.companies || []).filter(c => {
    return !searchQuery ||
      c.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.code?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.companyAdmin?.email?.toLowerCase().includes(searchQuery.toLowerCase());
  });

  const { telemetry } = data;

  return (
    <div className="saas-companies-explorer">
      
      {/* Header Banner */}
      <div className="explorer-header">
        <div className="header-left">
          <h2>Tenant Companies & Departments Explorer</h2>
          <p>Global multi-tenant governance. Monitor tenant departments, workforce capacity, Company Super Admins, and MRR telemetry.</p>
        </div>

        <div className="header-actions">
          <button 
            className="btn-refresh" 
            onClick={fetchOverview} 
            disabled={refreshing}
            title="Refresh Data"
          >
            <RefreshCw size={15} className={refreshing ? 'fa-spin' : ''} />
            <span>Sync</span>
          </button>

          <button 
            className="btn-register-company"
            onClick={() => {
              setRegisteredResult(null);
              setRegisterForm({
                companyName: '',
                adminName: '',
                adminEmail: '',
                adminPassword: 'Password123!',
                phone: '',
                plan: 'growth',
                industry: 'Enterprise Software',
                city: 'Lahore'
              });
              setShowRegisterModal(true);
            }}
          >
            <Plus size={16} />
            <span>Register New Company</span>
          </button>
        </div>
      </div>

      {/* Notifications */}
      {notification && (
        <div className={`explorer-alert ${notification.type}`}>
          {notification.type === 'success' ? <CheckCircle size={18} /> : <AlertCircle size={18} />}
          <span>{notification.message}</span>
        </div>
      )}

      {/* Telemetry Metrics Cards */}
      <div className="explorer-telemetry-grid">
        <div className="telemetry-card">
          <div className="card-icon-box purple">
            <Building2 size={24} />
          </div>
          <div>
            <span className="telemetry-label">Total Companies</span>
            <div className="telemetry-num">{telemetry?.totalCompanies || 0}</div>
            <span className="telemetry-sub">{telemetry?.activeCompanies || 0} Active Licenses</span>
          </div>
        </div>

        <div className="telemetry-card">
          <div className="card-icon-box green">
            <Crown size={24} />
          </div>
          <div>
            <span className="telemetry-label">Monthly Recurring Revenue</span>
            <div className="telemetry-num">PKR {(telemetry?.totalMRR || 0).toLocaleString()}</div>
            <span className="telemetry-sub">Recurring MRR in PKR</span>
          </div>
        </div>

        <div className="telemetry-card">
          <div className="card-icon-box blue">
            <Users size={24} />
          </div>
          <div>
            <span className="telemetry-label">Allocated Seat Capacity</span>
            <div className="telemetry-num">{telemetry?.totalSeatsAllocated || 0} Seats</div>
            <span className="telemetry-sub">{telemetry?.totalEmployees || 0} Active Workforce</span>
          </div>
        </div>
      </div>

      {/* Search Bar */}
      <div className="explorer-search-row">
        <div className="search-wrap">
          <Search size={16} />
          <input 
            type="text" 
            placeholder="Search by company name, organization code, or admin email..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
        <span className="results-count">{filteredCompanies.length} Tenant Companies</span>
      </div>

      {/* Companies List Cards */}
      <div className="companies-cards-container">
        {filteredCompanies.map((comp) => {
          const isExpanded = expandedCompanyId === comp._id;

          return (
            <div key={comp._id} className={`company-explorer-card ${comp.subscription?.status}`}>
              
              {/* Card Main Row */}
              <div className="comp-card-main">
                <div className="comp-identity-col">
                  <div className="comp-name-row">
                    <span className="comp-title">{comp.name}</span>
                    <span className="comp-code-tag">{comp.code}</span>
                    <span className={`comp-status-chip ${comp.subscription?.status}`}>
                      {comp.subscription?.status?.toUpperCase()}
                    </span>
                  </div>
                  <div className="comp-meta-row">
                    <span>{comp.industry}</span> • 
                    <span>{comp.address?.city || 'HQ'}, {comp.address?.country || 'Pakistan'}</span> • 
                    <span>Created {new Date(comp.createdAt).toLocaleDateString()}</span>
                  </div>
                </div>

                {/* Company Super Admin Info */}
                <div className="comp-admin-col">
                  <span className="col-header-label">Company Super Admin</span>
                  {comp.companyAdmin ? (
                    <div className="admin-info-box" style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <UserAvatar
                        src={comp.companyAdmin.avatar}
                        name={comp.companyAdmin.name}
                        size="sm"
                        shape="rounded"
                      />
                      <div>
                        <div className="admin-name-row">
                          <span className="admin-name" style={{ fontWeight: 600 }}>{comp.companyAdmin.name}</span>
                        </div>
                        <span className="admin-email">{comp.companyAdmin.email}</span>
                        <span className="admin-role-tag">{comp.companyAdmin.roleLabel}</span>
                      </div>
                    </div>
                  ) : (
                    <span className="no-admin-warn">No Admin Account Yet</span>
                  )}
                </div>

                {/* Stats Counters */}
                <div className="comp-counts-col">
                  <div className="count-badge depts" onClick={() => setExpandedCompanyId(isExpanded ? null : comp._id)}>
                    <Network size={15} />
                    <strong>{comp.departmentCount}</strong>
                    <span>Departments</span>
                    {isExpanded ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
                  </div>

                  <div className="count-badge employees">
                    <Users size={15} />
                    <strong>{comp.employeeCount}</strong>
                    <span>/ {comp.subscription?.maxEmployees} Seats</span>
                  </div>

                  <div className="count-badge branches">
                    <MapPin size={15} />
                    <strong>{comp.branchCount}</strong>
                    <span>Branches</span>
                  </div>
                </div>

                {/* Subscription & Actions */}
                <div className="comp-actions-col">
                  <div className="sub-price-tag">
                    <Crown size={14} />
                    <strong>{(comp.subscription?.plan || 'growth').toUpperCase()}</strong>
                    <span>PKR {(comp.subscription?.pricePKR || 18000).toLocaleString()}/mo</span>
                  </div>

                  <div className="comp-btns-row">
                    <button 
                      className="btn-action upgrade"
                      onClick={() => {
                        setSelectedOrgForUpgrade(comp);
                        setTargetPlan(comp.subscription?.plan || 'growth');
                        setShowUpgradeModal(true);
                      }}
                    >
                      Plan
                    </button>

                    <button 
                      className={`btn-action toggle ${comp.subscription?.status === 'active' ? 'suspend' : 'activate'}`}
                      onClick={() => handleToggleSubscriptionStatus(comp._id, comp.subscription?.status)}
                    >
                      {comp.subscription?.status === 'active' ? 'Suspend' : 'Activate'}
                    </button>
                  </div>
                </div>
              </div>

              {/* Expandable Departments Drawer */}
              {isExpanded && (
                <div className="departments-drawer">
                  <div className="drawer-header">
                    <Network size={16} />
                    <h4>Configured Departments in {comp.name} ({comp.departments.length})</h4>
                  </div>

                  {comp.departments.length > 0 ? (
                    <div className="dept-chips-grid">
                      {comp.departments.map((dept) => (
                        <div key={dept._id} className="dept-chip-card">
                          <span className="dept-chip-name">{dept.name}</span>
                          <span className="dept-chip-code">{dept.code}</span>
                          <span className={`dept-status-dot ${dept.status}`}></span>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="no-depts-text">No departments configured by Company Admin yet.</p>
                  )}
                </div>
              )}

            </div>
          );
        })}
      </div>

      {/* MODAL 1: Register New Company Direct Studio */}
      {showRegisterModal && (
        <div className="saas-modal-overlay">
          <div className="saas-modal-card">
            <div className="saas-modal-header">
              <div className="modal-title-wrap">
                <Building2 size={24} className="modal-icon" />
                <div>
                  <h3>Register Tenant & Issue Company Super Admin</h3>
                  <p>Auto-creates Organization, HQ Branch, 8h Shift, Department & Admin Account.</p>
                </div>
              </div>
              <button className="modal-close" onClick={() => setShowRegisterModal(false)}>×</button>
            </div>

            {registeredResult ? (
              <div className="provision-success-view">
                <div className="success-banner">
                  <CheckCircle size={32} />
                  <h4>Tenant Company Provisioned Successfully!</h4>
                  <p>The company is active and ready for the client's Company Super Admin.</p>
                </div>

                <div className="credentials-box">
                  <div className="cred-row">
                    <span>Company Name:</span>
                    <strong>{registeredResult.company.name} ({registeredResult.company.code})</strong>
                  </div>
                  <div className="cred-row">
                    <span>Login Portal:</span>
                    <code>http://localhost:5173/login</code>
                  </div>
                  <div className="cred-row">
                    <span>Super Admin Email:</span>
                    <strong>{registeredResult.credentials.email}</strong>
                  </div>
                  <div className="cred-row">
                    <span>Password:</span>
                    <strong>{registeredResult.credentials.temporaryPassword}</strong>
                  </div>
                  <div className="cred-row">
                    <span>Assigned Role:</span>
                    <span className="role-tag-pill">{registeredResult.credentials.roleLabel}</span>
                  </div>
                </div>

                <div className="modal-footer-actions">
                  <button 
                    className="btn-copy-welcome"
                    onClick={() => {
                      const msg = `Welcome to HREVIA-X HRMS!\n\nYour Company Super Admin Account is ready:\nCompany: ${registeredResult.company.name}\nLogin URL: http://localhost:5173/login\nEmail: ${registeredResult.credentials.email}\nPassword: ${registeredResult.credentials.temporaryPassword}\nRole: Company Super Admin\n\nYou can now log in, configure company settings, and create your HR Manager account.`;
                      copyToClipboard(msg);
                    }}
                  >
                    <Copy size={16} />
                    <span>Copy Welcome Email & Credentials</span>
                  </button>

                  <button className="btn-done" onClick={() => setShowRegisterModal(false)}>
                    Close
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleRegisterCompany} className="register-form">
                <div className="form-grid-2">
                  <div className="form-group">
                    <label>Company Trading Name *</label>
                    <input 
                      type="text" 
                      placeholder="e.g. Apex Global Logistics"
                      value={registerForm.companyName}
                      onChange={(e) => setRegisterForm({ ...registerForm, companyName: e.target.value })}
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label>Subscription Tier *</label>
                    <select 
                      value={registerForm.plan}
                      onChange={(e) => setRegisterForm({ ...registerForm, plan: e.target.value })}
                      required
                    >
                      <option value="starter">Starter (PKR 8,000 / mo • 50 Seats)</option>
                      <option value="growth">Growth (PKR 18,000 / mo • 200 Seats)</option>
                      <option value="enterprise">Enterprise (PKR 35,000 / mo • 1,000 Seats)</option>
                    </select>
                  </div>

                  <div className="form-group">
                    <label>Company Super Admin Name *</label>
                    <input 
                      type="text" 
                      placeholder="e.g. Muhammad Aslam"
                      value={registerForm.adminName}
                      onChange={(e) => setRegisterForm({ ...registerForm, adminName: e.target.value })}
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label>Admin Login Email *</label>
                    <input 
                      type="email" 
                      placeholder="e.g. aslam@apexlogistics.pk"
                      value={registerForm.adminEmail}
                      onChange={(e) => setRegisterForm({ ...registerForm, adminEmail: e.target.value })}
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label>Initial Admin Password *</label>
                    <input 
                      type="text" 
                      value={registerForm.adminPassword}
                      onChange={(e) => setRegisterForm({ ...registerForm, adminPassword: e.target.value })}
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label>Contact Phone</label>
                    <input 
                      type="text" 
                      placeholder="+92 300 1234567"
                      value={registerForm.phone}
                      onChange={(e) => setRegisterForm({ ...registerForm, phone: e.target.value })}
                    />
                  </div>
                </div>

                <div className="modal-footer-actions">
                  <button type="button" className="btn-cancel" onClick={() => setShowRegisterModal(false)}>
                    Cancel
                  </button>
                  <button type="submit" className="btn-submit" disabled={registering}>
                    <Sparkles size={16} />
                    <span>{registering ? 'Provisioning...' : 'Provision Company & Issue Super Admin'}</span>
                  </button>
                </div>
              </form>
            )}

          </div>
        </div>
      )}

      {/* MODAL 2: Upgrade Plan Modal */}
      {showUpgradeModal && selectedOrgForUpgrade && (
        <div className="saas-modal-overlay">
          <div className="saas-modal-card" style={{ maxWidth: '440px' }}>
            <div className="saas-modal-header">
              <div className="modal-title-wrap">
                <Crown size={22} className="modal-icon" />
                <div>
                  <h3>Change SaaS Plan</h3>
                  <p>{selectedOrgForUpgrade.name}</p>
                </div>
              </div>
              <button className="modal-close" onClick={() => setShowUpgradeModal(false)}>×</button>
            </div>

            <form onSubmit={handleUpgradePlan} style={{ marginTop: '16px' }}>
              <div className="form-group">
                <label>Select New Commercial Tier</label>
                <select 
                  value={targetPlan}
                  onChange={(e) => setTargetPlan(e.target.value)}
                >
                  <option value="starter">Starter — PKR 8,000 / mo (50 Seats)</option>
                  <option value="growth">Growth — PKR 18,000 / mo (200 Seats)</option>
                  <option value="enterprise">Enterprise — PKR 35,000 / mo (1000 Seats)</option>
                </select>
              </div>

              <div className="modal-footer-actions" style={{ marginTop: '20px' }}>
                <button type="button" className="btn-cancel" onClick={() => setShowUpgradeModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn-submit" disabled={upgrading}>
                  <span>{upgrading ? 'Updating...' : 'Confirm Upgrade'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};

export default CompaniesOverviewManagement;
