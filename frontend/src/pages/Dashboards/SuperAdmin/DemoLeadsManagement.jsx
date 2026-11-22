import React, { useState, useEffect } from 'react';
import { nodeApi } from '../../../services/api';
import UserAvatar from '../../../components/UserAvatar';
import './DemoLeadsManagement.css';

const DemoLeadsManagement = () => {
  // Top-level Navigation View
  const [activeView, setActiveView] = useState('pipeline'); // 'pipeline' | 'tenants' | 'kanban'
  
  // Leads Pipeline State
  const [leads, setLeads] = useState([]);
  const [leadStats, setLeadStats] = useState({
    total: 0,
    new: 0,
    contacted: 0,
    scheduled: 0,
    closedWon: 0,
    closedLost: 0
  });
  const [filterStatus, setFilterStatus] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [loadingLeads, setLoadingLeads] = useState(true);

  // Subscriptions & SaaS Telemetry State
  const [subscriptions, setSubscriptions] = useState([]);
  const [saasTelemetry, setSaasTelemetry] = useState({
    totalTenants: 0,
    activeTenants: 0,
    totalMRR: 0,
    totalSeatsAllocated: 0,
    currency: 'PKR'
  });
  const [loadingSubscriptions, setLoadingSubscriptions] = useState(false);

  // Modals
  const [selectedLead, setSelectedLead] = useState(null);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [provisionModal, setProvisionModal] = useState({
    open: false,
    lead: null,
    companyName: '',
    adminName: '',
    adminEmail: '',
    adminPassword: 'Password123!',
    plan: 'growth',
    phone: '',
    city: 'Lahore',
    loading: false,
    result: null,
    copied: false
  });

  // Upgrade Plan Modal
  const [upgradeModal, setUpgradeModal] = useState({
    open: false,
    sub: null,
    selectedPlan: 'growth',
    loading: false
  });

  useEffect(() => {
    fetchLeads();
    fetchSubscriptions();
  }, [filterStatus]);

  // 1. Fetch Demo Leads
  const fetchLeads = async () => {
    try {
      setLoadingLeads(true);
      const res = await nodeApi.get('/api/demo/requests', {
        params: {
          status: filterStatus !== 'all' ? filterStatus : undefined,
          search: searchTerm || undefined
        }
      });
      if (res.data?.success) {
        setLeads(res.data.data || []);
        if (res.data.stats) setLeadStats(res.data.stats);
      }
    } catch (err) {
      console.error('Failed to load demo leads:', err);
    } finally {
      setLoadingLeads(false);
    }
  };

  // 2. Fetch Subscriptions & MRR Telemetry
  const fetchSubscriptions = async () => {
    try {
      setLoadingSubscriptions(true);
      const res = await nodeApi.get('/api/subscription/all');
      if (res.data?.success) {
        setSubscriptions(res.data.subscriptions || []);
        if (res.data.telemetry) setSaasTelemetry(res.data.telemetry);
      }
    } catch (err) {
      console.warn('Subscription fetch warning:', err.message);
    } finally {
      setLoadingSubscriptions(false);
    }
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchLeads();
  };

  const handleUpdateStatus = async (leadId, newStatus) => {
    try {
      const res = await nodeApi.patch(`/api/demo/requests/${leadId}/status`, { status: newStatus });
      if (res.data?.success) {
        fetchLeads();
      }
    } catch (err) {
      alert(`Could not update status: ${err.message}`);
    }
  };

  const handleDeleteLead = async (leadId) => {
    if (!window.confirm('Are you sure you want to delete this lead?')) return;
    try {
      await nodeApi.delete(`/api/demo/requests/${leadId}`);
      fetchLeads();
    } catch (err) {
      alert(`Delete failed: ${err.message}`);
    }
  };

  // Open 1-Click Provisioning Modal
  const openProvisionModal = (lead = null) => {
    setProvisionModal({
      open: true,
      lead: lead,
      companyName: lead ? lead.company : '',
      adminName: lead ? lead.name : '',
      adminEmail: lead ? lead.email : '',
      adminPassword: 'Password123!',
      plan: lead?.plan || 'growth',
      phone: lead ? lead.phone : '',
      city: 'Lahore',
      loading: false,
      result: null,
      copied: false
    });
  };

  // Execute 1-Click Provisioning
  const handleExecuteProvision = async (e) => {
    e.preventDefault();
    setProvisionModal(prev => ({ ...prev, loading: true }));

    try {
      const res = await nodeApi.post('/api/demo/provision-tenant', {
        leadId: provisionModal.lead?._id,
        companyName: provisionModal.companyName,
        adminName: provisionModal.adminName,
        adminEmail: provisionModal.adminEmail,
        adminPassword: provisionModal.adminPassword,
        plan: provisionModal.plan,
        phone: provisionModal.phone,
        city: provisionModal.city
      });

      if (res.data?.success) {
        setProvisionModal(prev => ({
          ...prev,
          loading: false,
          result: res.data
        }));
        fetchLeads();
        fetchSubscriptions();
      } else {
        alert(res.data?.error || 'Provisioning failed');
        setProvisionModal(prev => ({ ...prev, loading: false }));
      }
    } catch (err) {
      alert(err.response?.data?.error || err.response?.data?.details || err.message);
      setProvisionModal(prev => ({ ...prev, loading: false }));
    }
  };

  const handleCopyCredentials = () => {
    if (!provisionModal.result) return;
    const creds = provisionModal.result.credentials;
    const tenant = provisionModal.result.tenant;
    const text = `🎉 Welcome to HREVIA-X Enterprise SaaS Platform!\n\nYour dedicated multi-tenant HRMS portal is ready.\n\n🏢 Company: ${tenant.name} (${tenant.code})\n📦 Plan: ${tenant.plan}\n👤 Admin: ${creds.adminName}\n📧 Email: ${creds.email}\n🔑 Password: ${creds.temporaryPassword}\n🌐 Login URL: ${window.location.origin}/login\n\nPlease log in to start adding staff and configuring shifts.`;
    
    navigator.clipboard.writeText(text);
    setProvisionModal(prev => ({ ...prev, copied: true }));
    setTimeout(() => {
      setProvisionModal(prev => ({ ...prev, copied: false }));
    }, 2500);
  };

  // Toggle Tenant Subscription Status (Suspend / Reactivate)
  const handleToggleSubStatus = async (orgId, currentStatus) => {
    const newStatus = currentStatus === 'suspended' ? 'active' : 'suspended';
    if (!window.confirm(`Are you sure you want to mark this tenant subscription as '${newStatus}'?`)) return;

    try {
      const res = await nodeApi.patch(`/api/subscription/${orgId}/status`, { status: newStatus });
      if (res.data?.success) {
        fetchSubscriptions();
      }
    } catch (err) {
      alert(err.response?.data?.error || err.message);
    }
  };

  // Submit Plan Upgrade
  const handleUpgradePlanSubmit = async (e) => {
    e.preventDefault();
    if (!upgradeModal.sub) return;

    setUpgradeModal(prev => ({ ...prev, loading: true }));
    try {
      const orgId = upgradeModal.sub.organization?._id || upgradeModal.sub.organization;
      const res = await nodeApi.patch(`/api/subscription/${orgId}/plan`, {
        plan: upgradeModal.selectedPlan
      });
      if (res.data?.success) {
        setUpgradeModal({ open: false, sub: null, selectedPlan: 'growth', loading: false });
        fetchSubscriptions();
      }
    } catch (err) {
      alert(err.response?.data?.error || err.message);
      setUpgradeModal(prev => ({ ...prev, loading: false }));
    }
  };

  return (
    <div className="demo-leads-management">
      
      {/* SaaS Executive Command Header */}
      <div className="leads-page-header">
        <div>
          <div className="badge-saas-command">
            <span className="dot-live"></span>
            <span>SaaS Master Control Engine</span>
            <span className="pill-mrr">MRR: PKR {saasTelemetry.totalMRR.toLocaleString()}</span>
          </div>
          <h1>
            <i className="fas fa-rocket text-cyan"></i>
            Commercial SaaS Command Center
          </h1>
          <p>
            Track incoming B2B demo leads, manage multi-tenant subscription tiers, and provision live isolated client organizations in 1 click.
          </p>
        </div>

        <div className="header-action-group">
          <button 
            onClick={() => openProvisionModal(null)}
            className="btn-primary btn-provision-new"
          >
            <i className="fas fa-plus-circle"></i>
            1-Click Provision Tenant
          </button>
        </div>
      </div>

      {/* Primary Navigation Views */}
      <div className="saas-view-switcher">
        <button
          onClick={() => setActiveView('pipeline')}
          className={`view-tab ${activeView === 'pipeline' ? 'active' : ''}`}
        >
          <i className="fas fa-table-list"></i>
          <span>Sales Leads Pipeline ({leadStats.total})</span>
        </button>
        <button
          onClick={() => setActiveView('kanban')}
          className={`view-tab ${activeView === 'kanban' ? 'active' : ''}`}
        >
          <i className="fas fa-columns"></i>
          <span>Interactive Kanban Board</span>
        </button>
        <button
          onClick={() => setActiveView('tenants')}
          className={`view-tab ${activeView === 'tenants' ? 'active' : ''}`}
        >
          <i className="fas fa-building-shield"></i>
          <span>Tenant Subscriptions & Licenses ({saasTelemetry.totalTenants})</span>
        </button>
      </div>

      {/* ========================================================================= */}
      {/* VIEW 1: SALES LEADS PIPELINE (TABLE VIEW)                                 */}
      {/* ========================================================================= */}
      {activeView === 'pipeline' && (
        <div className="pipeline-view-container">
          
          {/* KPI Stats Ribbon */}
          <div className="leads-stats-grid">
            <div className="lead-stat-card blue">
              <div className="stat-icon"><i className="fas fa-inbox"></i></div>
              <div className="stat-data">
                <h3>{leadStats.total}</h3>
                <p>Total Inquiries</p>
              </div>
            </div>
            <div className="lead-stat-card amber">
              <div className="stat-icon"><i className="fas fa-bell"></i></div>
              <div className="stat-data">
                <h3>{leadStats.new}</h3>
                <p>New / Awaiting Contact</p>
              </div>
            </div>
            <div className="lead-stat-card purple">
              <div className="stat-icon"><i className="fas fa-calendar-check"></i></div>
              <div className="stat-data">
                <h3>{leadStats.scheduled}</h3>
                <p>Demos Scheduled</p>
              </div>
            </div>
            <div className="lead-stat-card green">
              <div className="stat-icon"><i className="fas fa-award"></i></div>
              <div className="stat-data">
                <h3>{leadStats.closedWon}</h3>
                <p>Closed Won & Provisioned</p>
              </div>
            </div>
          </div>

          {/* Filter Tabs & Search Bar */}
          <div className="leads-controls-bar">
            <div className="status-filter-tabs">
              {[
                { id: 'all', label: 'All Requests' },
                { id: 'new', label: 'New' },
                { id: 'contacted', label: 'Contacted' },
                { id: 'demo_scheduled', label: 'Demo Scheduled' },
                { id: 'closed_won', label: 'Closed Won' },
                { id: 'closed_lost', label: 'Closed Lost' }
              ].map(t => (
                <button
                  key={t.id}
                  onClick={() => setFilterStatus(t.id)}
                  className={`filter-pill ${filterStatus === t.id ? 'active' : ''}`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            <form onSubmit={handleSearchSubmit} className="leads-search-form">
              <i className="fas fa-search search-icon"></i>
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search by company, name, email..."
              />
            </form>
          </div>

          {/* Leads Data Table */}
          <div className="leads-table-container">
            {loadingLeads ? (
              <div className="leads-loading">
                <i className="fas fa-spinner fa-spin fa-2x text-cyan"></i>
                <p>Loading enterprise demo leads...</p>
              </div>
            ) : leads.length === 0 ? (
              <div className="leads-empty">
                <i className="fas fa-inbox fa-3x"></i>
                <h3>No demo requests found</h3>
                <p>When potential clients request a demo on your landing page, they will appear here instantly.</p>
              </div>
            ) : (
              <table className="leads-table">
                <thead>
                  <tr>
                    <th>Company & Contact</th>
                    <th>Phone & Email</th>
                    <th>Headcount & Tier</th>
                    <th>Meeting Slot</th>
                    <th>Pipeline Stage</th>
                    <th>Tenant Provisioning</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {leads.map((lead) => (
                    <tr key={lead._id}>
                      <td>
                        <div className="lead-company-cell">
                          <strong>{lead.company}</strong>
                          <span className="lead-contact-name" style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                            <UserAvatar name={lead.name} size="xs" />
                            {lead.name}
                          </span>
                        </div>
                      </td>
                      <td>
                        <div className="lead-contact-info">
                          <div><i className="fas fa-phone"></i> {lead.phone}</div>
                          <div><i className="fas fa-envelope"></i> {lead.email}</div>
                        </div>
                      </td>
                      <td>
                        <span className="badge-size">{lead.employeeCount || '51-200'} Seats</span>
                        <span className="badge-plan">{lead.plan ? lead.plan.toUpperCase() : 'GROWTH'}</span>
                      </td>
                      <td>
                        <div className="lead-date-cell">
                          <span>{lead.preferredDate ? new Date(lead.preferredDate).toLocaleDateString() : 'ASAP'}</span>
                          <small>{lead.preferredTime || '11:00 AM'}</small>
                        </div>
                      </td>
                      <td>
                        <select
                          value={lead.status || 'new'}
                          onChange={(e) => handleUpdateStatus(lead._id, e.target.value)}
                          className={`status-select ${lead.status || 'new'}`}
                        >
                          <option value="new">New</option>
                          <option value="contacted">Contacted</option>
                          <option value="demo_scheduled">Demo Scheduled</option>
                          <option value="closed_won">Closed Won</option>
                          <option value="closed_lost">Closed Lost</option>
                        </select>
                      </td>
                      <td>
                        {lead.tenantCreated ? (
                          <span className="badge-provisioned">
                            <i className="fas fa-check-circle"></i>
                            Live ({lead.tenantCreated.code || 'ACTIVE'})
                          </span>
                        ) : (
                          <button
                            onClick={() => openProvisionModal(lead)}
                            className="btn-table-provision"
                            title="1-Click Provision Live Tenant"
                          >
                            <i className="fas fa-bolt"></i>
                            Provision Tenant
                          </button>
                        )}
                      </td>
                      <td>
                        <div className="table-action-buttons">
                          <button
                            onClick={() => { setSelectedLead(lead); setShowDetailModal(true); }}
                            className="btn-icon"
                            title="View Full Details"
                          >
                            <i className="fas fa-eye"></i>
                          </button>
                          <button
                            onClick={() => handleDeleteLead(lead._id)}
                            className="btn-icon btn-danger"
                            title="Delete Lead"
                          >
                            <i className="fas fa-trash"></i>
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>

        </div>
      )}

      {/* ========================================================================= */}
      {/* VIEW 2: VISUAL SALES PIPELINE KANBAN BOARD                                */}
      {/* ========================================================================= */}
      {activeView === 'kanban' && (
        <div className="kanban-board-container">
          {[
            { id: 'new', title: 'New Inquiries', color: '#f59e0b', icon: 'fa-inbox' },
            { id: 'contacted', title: 'Contacted', color: '#0284c7', icon: 'fa-phone' },
            { id: 'demo_scheduled', title: 'Demo Scheduled', color: '#9333ea', icon: 'fa-calendar-check' },
            { id: 'closed_won', title: 'Closed Won (Tenants)', color: '#16a34a', icon: 'fa-trophy' },
            { id: 'closed_lost', title: 'Closed Lost', color: '#ef4444', icon: 'fa-xmark' }
          ].map(col => {
            const columnLeads = leads.filter(l => (l.status || 'new') === col.id);
            return (
              <div key={col.id} className="kanban-column">
                <div className="kanban-col-header" style={{ borderTopColor: col.color }}>
                  <div className="col-title">
                    <i className={`fas ${col.icon}`} style={{ color: col.color }}></i>
                    <h4>{col.title}</h4>
                  </div>
                  <span className="col-count">{columnLeads.length}</span>
                </div>

                <div className="kanban-cards-stack">
                  {columnLeads.length === 0 ? (
                    <div className="kanban-empty-col">No leads in this stage</div>
                  ) : (
                    columnLeads.map(item => (
                      <div key={item._id} className="kanban-card">
                        <div className="card-top">
                          <strong>{item.company}</strong>
                          <span className="badge-plan-mini">{item.plan || 'growth'}</span>
                        </div>
                        <div className="card-contact">
                          <span><i className="fas fa-user"></i> {item.name}</span>
                          <span><i className="fas fa-phone"></i> {item.phone}</span>
                        </div>
                        <div className="card-meta">
                          <span>{item.employeeCount || '51-200'} Seats</span>
                          <span className="card-date">{item.preferredDate ? new Date(item.preferredDate).toLocaleDateString() : 'ASAP'}</span>
                        </div>
                        <div className="card-actions-row">
                          {!item.tenantCreated && (
                            <button
                              onClick={() => openProvisionModal(item)}
                              className="btn-kanban-provision"
                            >
                              <i className="fas fa-bolt"></i> Provision
                            </button>
                          )}
                          <button
                            onClick={() => { setSelectedLead(item); setShowDetailModal(true); }}
                            className="btn-kanban-view"
                          >
                            Details
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* ========================================================================= */}
      {/* VIEW 3: TENANT SUBSCRIPTIONS & LICENSES                                   */}
      {/* ========================================================================= */}
      {activeView === 'tenants' && (
        <div className="tenants-view-container">
          
          {/* SaaS MRR & Fleet Telemetry Cards */}
          <div className="leads-stats-grid">
            <div className="lead-stat-card green">
              <div className="stat-icon"><i className="fas fa-money-bill-trend-up"></i></div>
              <div className="stat-data">
                <h3>PKR {saasTelemetry.totalMRR.toLocaleString()}</h3>
                <p>Monthly Recurring Revenue (MRR)</p>
              </div>
            </div>
            <div className="lead-stat-card blue">
              <div className="stat-icon"><i className="fas fa-city"></i></div>
              <div className="stat-data">
                <h3>{saasTelemetry.totalTenants}</h3>
                <p>Total Client Organizations</p>
              </div>
            </div>
            <div className="lead-stat-card purple">
              <div className="stat-icon"><i className="fas fa-users-gear"></i></div>
              <div className="stat-data">
                <h3>{saasTelemetry.totalSeatsAllocated}</h3>
                <p>Employee Seats Managed</p>
              </div>
            </div>
            <div className="lead-stat-card amber">
              <div className="stat-icon"><i className="fas fa-shield-check"></i></div>
              <div className="stat-data">
                <h3>100% Isolated</h3>
                <p>Multi-Tenant DB Encryption</p>
              </div>
            </div>
          </div>

          {/* Subscriptions Table */}
          <div className="leads-table-container">
            {loadingSubscriptions ? (
              <div className="leads-loading">
                <i className="fas fa-spinner fa-spin fa-2x text-cyan"></i>
                <p>Fetching active tenant subscriptions...</p>
              </div>
            ) : subscriptions.length === 0 ? (
              <div className="leads-empty">
                <i className="fas fa-building-circle-check fa-3x"></i>
                <h3>No Subscribed Tenants Yet</h3>
                <p>Provision your first client using the 1-Click Provision button above.</p>
              </div>
            ) : (
              <table className="leads-table">
                <thead>
                  <tr>
                    <th>Tenant Organization</th>
                    <th>Code</th>
                    <th>Subscription Tier</th>
                    <th>Monthly Price</th>
                    <th>Employee Seats</th>
                    <th>License Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {subscriptions.map(sub => {
                    const org = sub.organization || {};
                    return (
                      <tr key={sub._id}>
                        <td>
                          <strong>{org.name || 'Unnamed Tenant'}</strong>
                          <div className="text-xs text-muted">{org.contact?.email || 'No email'}</div>
                        </td>
                        <td><span className="code-tag">{org.code || 'CODE'}</span></td>
                        <td>
                          <span className={`pill-tier ${sub.plan}`}>
                            {(sub.plan || 'growth').toUpperCase()}
                          </span>
                        </td>
                        <td>
                          <strong>PKR {(sub.pricePKR || 0).toLocaleString()}</strong>
                          <span className="text-xs text-muted"> / mo</span>
                        </td>
                        <td>
                          <span>Up to {sub.maxEmployees || 200} seats</span>
                        </td>
                        <td>
                          <span className={`status-pill ${sub.status}`}>
                            <span className="status-dot"></span>
                            {sub.status ? sub.status.toUpperCase() : 'ACTIVE'}
                          </span>
                        </td>
                        <td>
                          <div className="table-action-buttons">
                            <button
                              onClick={() => setUpgradeModal({ open: true, sub, selectedPlan: sub.plan, loading: false })}
                              className="btn-icon"
                              title="Upgrade Plan / Seats"
                              style={{ color: '#0284c7' }}
                            >
                              <i className="fas fa-arrow-up-right-dots"></i>
                            </button>
                            <button
                              onClick={() => handleToggleSubStatus(org._id, sub.status)}
                              className={`btn-icon ${sub.status === 'suspended' ? 'btn-activate' : 'btn-danger'}`}
                              title={sub.status === 'suspended' ? 'Reactivate License' : 'Suspend License'}
                            >
                              <i className={`fas ${sub.status === 'suspended' ? 'fa-play' : 'fa-ban'}`}></i>
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </div>

        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL 1: VIEW LEAD DETAILS                                                */}
      {/* ========================================================================= */}
      {showDetailModal && selectedLead && (
        <div className="modal-overlay" onClick={() => setShowDetailModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '580px' }}>
            <div className="modal-header">
              <h2><i className="fas fa-building"></i> {selectedLead.company} Demo Request</h2>
              <button className="btn-close" onClick={() => setShowDetailModal(false)}>
                <i className="fas fa-times"></i>
              </button>
            </div>
            <div className="modal-body">
              <div className="detail-field-grid">
                <div className="detail-item">
                  <span className="label">Contact Person</span>
                  <strong>{selectedLead.name}</strong>
                </div>
                <div className="detail-item">
                  <span className="label">Work Email</span>
                  <strong>{selectedLead.email}</strong>
                </div>
                <div className="detail-item">
                  <span className="label">Phone</span>
                  <strong>{selectedLead.phone}</strong>
                </div>
                <div className="detail-item">
                  <span className="label">Company Seats</span>
                  <strong>{selectedLead.employeeCount} Employees</strong>
                </div>
                <div className="detail-item">
                  <span className="label">Preferred Meeting Date</span>
                  <strong>{selectedLead.preferredDate ? new Date(selectedLead.preferredDate).toLocaleDateString() : 'ASAP'}</strong>
                </div>
                <div className="detail-item">
                  <span className="label">Preferred Time</span>
                  <strong>{selectedLead.preferredTime || '11:00 AM'}</strong>
                </div>
              </div>

              {selectedLead.selectedModules && selectedLead.selectedModules.length > 0 && (
                <div className="modules-interest-box">
                  <span className="label">Modules of Interest:</span>
                  <div className="modules-tags">
                    {selectedLead.selectedModules.map((m, idx) => (
                      <span key={idx} className="module-tag">{m}</span>
                    ))}
                  </div>
                </div>
              )}

              {selectedLead.notes && (
                <div className="lead-notes-box">
                  <span className="label">Client Message / Notes:</span>
                  <p>{selectedLead.notes}</p>
                </div>
              )}

              <div className="modal-footer" style={{ marginTop: '1.5rem', borderTop: '1px solid #e2e8f0', paddingTop: '1rem' }}>
                <button 
                  onClick={() => {
                    setShowDetailModal(false);
                    openProvisionModal(selectedLead);
                  }}
                  className="btn-primary"
                  style={{ background: 'linear-gradient(135deg, #0284c7 0%, #4f46e5 100%)' }}
                >
                  <i className="fas fa-bolt"></i> 1-Click Provision Tenant Now
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL 2: 1-CLICK TENANT PROVISIONING                                      */}
      {/* ========================================================================= */}
      {provisionModal.open && (
        <div className="modal-overlay" onClick={() => setProvisionModal(prev => ({ ...prev, open: false }))}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '620px' }}>
            <div className="modal-header">
              <h2>
                <i className="fas fa-rocket" style={{ color: '#0284c7', marginRight: '8px' }}></i>
                1-Click Multi-Tenant Provisioner
              </h2>
              <button className="btn-close" onClick={() => setProvisionModal(prev => ({ ...prev, open: false }))}>
                <i className="fas fa-times"></i>
              </button>
            </div>

            <div className="modal-body">
              {provisionModal.result ? (
                /* Celebration Success View */
                <div className="provision-success-view">
                  <div className="success-icon-badge">
                    <i className="fas fa-check-circle fa-3x text-green"></i>
                  </div>
                  <h3>Tenant Successfully Initialized!</h3>
                  <p className="success-sub">
                    Organization, default branch, shifts, department, company admin account, and active SaaS subscription have been provisioned in MongoDB.
                  </p>

                  <div className="credentials-box">
                    <div className="cred-row">
                      <span>Company Name:</span>
                      <strong>{provisionModal.result.tenant.name}</strong>
                    </div>
                    <div className="cred-row">
                      <span>Tenant Code:</span>
                      <strong className="code-tag">{provisionModal.result.tenant.code}</strong>
                    </div>
                    <div className="cred-row">
                      <span>SaaS Plan:</span>
                      <strong className="text-purple">{provisionModal.result.tenant.plan}</strong>
                    </div>
                    <div className="cred-row">
                      <span>Admin Email:</span>
                      <strong>{provisionModal.result.credentials.email}</strong>
                    </div>
                    <div className="cred-row">
                      <span>Temporary Password:</span>
                      <strong className="font-mono">{provisionModal.result.credentials.temporaryPassword}</strong>
                    </div>
                  </div>

                  <div className="provision-success-actions">
                    <button
                      onClick={handleCopyCredentials}
                      className="btn-primary"
                      style={{ background: provisionModal.copied ? '#10b981' : '#0284c7', width: '100%', marginBottom: '8px' }}
                    >
                      <i className={provisionModal.copied ? 'fas fa-check' : 'fas fa-copy'}></i>
                      {provisionModal.copied ? 'Copied Welcome Message!' : 'Copy Client Login Credentials'}
                    </button>
                    <button
                      onClick={() => setProvisionModal(prev => ({ ...prev, open: false }))}
                      className="btn-secondary"
                      style={{ width: '100%' }}
                    >
                      Done
                    </button>
                  </div>
                </div>
              ) : (
                /* Form View */
                <form onSubmit={handleExecuteProvision}>
                  <p className="provision-form-intro">
                    Enter the client details below. Clicking <strong>Initialize Live Tenant</strong> will create the isolated database organization, default HQ branch, general shifts, and company admin credentials in under 2 seconds.
                  </p>

                  <div className="form-group-grid">
                    <div className="form-field">
                      <label>Company / Organization Name *</label>
                      <input
                        type="text"
                        required
                        value={provisionModal.companyName}
                        onChange={(e) => setProvisionModal(prev => ({ ...prev, companyName: e.target.value }))}
                        placeholder="e.g. Apex Global Logistics"
                      />
                    </div>

                    <div className="form-field">
                      <label>SaaS Subscription Tier</label>
                      <select
                        value={provisionModal.plan}
                        onChange={(e) => setProvisionModal(prev => ({ ...prev, plan: e.target.value }))}
                      >
                        <option value="starter">Starter Plan (PKR 8,000 / mo • 50 Seats)</option>
                        <option value="growth">Growth Plan (PKR 18,000 / mo • 200 Seats)</option>
                        <option value="enterprise">Enterprise Plan (PKR 35,000 / mo • 1,000 Seats)</option>
                      </select>
                    </div>

                    <div className="form-field">
                      <label>Company Admin Full Name *</label>
                      <input
                        type="text"
                        required
                        value={provisionModal.adminName}
                        onChange={(e) => setProvisionModal(prev => ({ ...prev, adminName: e.target.value }))}
                        placeholder="e.g. Hamza Tariq"
                      />
                    </div>

                    <div className="form-field">
                      <label>Company Admin Email (Login) *</label>
                      <input
                        type="email"
                        required
                        value={provisionModal.adminEmail}
                        onChange={(e) => setProvisionModal(prev => ({ ...prev, adminEmail: e.target.value }))}
                        placeholder="e.g. admin@apex.com"
                      />
                    </div>

                    <div className="form-field">
                      <label>Initial Temporary Password</label>
                      <input
                        type="text"
                        required
                        value={provisionModal.adminPassword}
                        onChange={(e) => setProvisionModal(prev => ({ ...prev, adminPassword: e.target.value }))}
                      />
                    </div>

                    <div className="form-field">
                      <label>Contact Phone</label>
                      <input
                        type="text"
                        value={provisionModal.phone}
                        onChange={(e) => setProvisionModal(prev => ({ ...prev, phone: e.target.value }))}
                        placeholder="+92 300 1234567"
                      />
                    </div>
                  </div>

                  <div className="modal-footer" style={{ marginTop: '1.5rem', borderTop: '1px solid #e2e8f0', paddingTop: '1rem', display: 'flex', justifyContent: 'flex-end', gap: '8px' }}>
                    <button
                      type="button"
                      onClick={() => setProvisionModal(prev => ({ ...prev, open: false }))}
                      className="btn-secondary"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={provisionModal.loading}
                      className="btn-primary"
                      style={{ background: 'linear-gradient(135deg, #0284c7 0%, #4f46e5 100%)', display: 'flex', alignItems: 'center', gap: '6px' }}
                    >
                      {provisionModal.loading ? (
                        <>
                          <i className="fas fa-spinner fa-spin"></i>
                          <span>Provisioning Tenant...</span>
                        </>
                      ) : (
                        <>
                          <i className="fas fa-bolt"></i>
                          <span>Initialize Live Tenant</span>
                        </>
                      )}
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL 3: UPGRADE TENANT PLAN MODAL                                        */}
      {/* ========================================================================= */}
      {upgradeModal.open && upgradeModal.sub && (
        <div className="modal-overlay" onClick={() => setUpgradeModal({ open: false, sub: null, selectedPlan: 'growth', loading: false })}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '480px' }}>
            <div className="modal-header">
              <h2><i className="fas fa-arrow-up-right-dots text-cyan"></i> Upgrade Tenant Subscription</h2>
              <button className="btn-close" onClick={() => setUpgradeModal({ open: false, sub: null, selectedPlan: 'growth', loading: false })}>
                <i className="fas fa-times"></i>
              </button>
            </div>
            <form onSubmit={handleUpgradePlanSubmit} className="modal-body">
              <p className="text-muted text-sm mb-4">
                Select a new subscription tier for <strong>{upgradeModal.sub.organization?.name}</strong>.
              </p>
              
              <div className="tier-options-group">
                {[
                  { id: 'starter', name: 'Starter Plan', price: 'PKR 8,000 / mo', seats: '50 Seats' },
                  { id: 'growth', name: 'Growth Plan', price: 'PKR 18,000 / mo', seats: '200 Seats (Popular)' },
                  { id: 'enterprise', name: 'Enterprise Plan', price: 'PKR 35,000 / mo', seats: '1,000 Seats (Custom SLA)' }
                ].map(t => (
                  <label key={t.id} className={`tier-card-option ${upgradeModal.selectedPlan === t.id ? 'active' : ''}`}>
                    <input
                      type="radio"
                      name="planSelect"
                      value={t.id}
                      checked={upgradeModal.selectedPlan === t.id}
                      onChange={(e) => setUpgradeModal(prev => ({ ...prev, selectedPlan: e.target.value }))}
                      style={{ display: 'none' }}
                    />
                    <div className="tier-info">
                      <strong>{t.name}</strong>
                      <span className="tier-seats">{t.seats}</span>
                    </div>
                    <span className="tier-price">{t.price}</span>
                  </label>
                ))}
              </div>

              <div className="modal-footer" style={{ marginTop: '1.5rem', borderTop: '1px solid #e2e8f0', paddingTop: '1rem', display: 'flex', justifyContent: 'flex-end', gap: '8px' }}>
                <button
                  type="button"
                  onClick={() => setUpgradeModal({ open: false, sub: null, selectedPlan: 'growth', loading: false })}
                  className="btn-secondary"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={upgradeModal.loading}
                  className="btn-primary"
                >
                  {upgradeModal.loading ? 'Updating...' : 'Save Subscription'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};

export default DemoLeadsManagement;
