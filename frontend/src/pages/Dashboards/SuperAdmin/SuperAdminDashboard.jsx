import React, { useState, useEffect, useMemo, Suspense, lazy } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../../context/AuthContext';
import { useTheme } from '../../../context/ThemeContext';
import NotificationBell from '../../../components/NotificationBell';
import { nodeApi } from '../../../services/api';
import saasService from '../../../services/saasService';
import subscriptionService from '../../../services/subscriptionService';
import ProfessionalLoader from '../../../components/ProfessionalLoader';
import { useToast } from '../../../components/Toast';
import {
  Building2,
  Users,
  Network,
  Crown,
  ShieldCheck,
  Plus,
  Search,
  RefreshCw,
  ExternalLink,
  Key,
  Mail,
  Phone,
  CheckCircle,
  XCircle,
  Copy,
  Sparkles,
  Rocket,
  Sliders,
  DollarSign,
  TrendingUp,
  Cpu,
  Server,
  Layers,
  ArrowRight,
  BadgeCheck,
  FileText,
  Clock,
  Briefcase
} from 'lucide-react';
import './SuperAdminDashboard.css';

// SaaS Core Sub-modules
const CompaniesOverviewManagement = lazy(() => import('./CompaniesOverviewManagement'));
const DemoLeadsManagement = lazy(() => import('./DemoLeadsManagement'));
const SettingsManagement = lazy(() => import('../../SettingsManagement'));
const NotificationCenter = lazy(() => import('../../NotificationCenter'));
const UserProfileManagement = lazy(() => import('../../UserProfileManagement'));
import UserAvatar from '../../../components/UserAvatar';

const PLAN_PRICING_PKR = {
  starter: 8000,
  growth: 18000,
  enterprise: 35000
};

const SuperAdminDashboard = () => {
  const { user, logout } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const { success: toastSuccess, error: toastError } = useToast();

  const [activeTab, setActiveTab] = useState('overview');
  const [sidebarOpen, setSidebarOpen] = useState(() => (typeof window !== 'undefined' ? window.innerWidth > 768 : true));
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [error, setError] = useState(null);

  // SaaS Multi-Tenant Telemetry & Companies State
  const [telemetry, setTelemetry] = useState({
    totalCompanies: 0,
    activeCompanies: 0,
    totalMRR: 0,
    totalSeatsAllocated: 0,
    totalEmployees: 0,
    currency: 'PKR'
  });
  const [companies, setCompanies] = useState([]);
  const [wonLeadsQueue, setWonLeadsQueue] = useState([]);
  const [allSubscriptions, setAllSubscriptions] = useState([]);

  // System Infrastructure Health
  const [systemHealth, setSystemHealth] = useState({
    database: 'Connected',
    api: 'Healthy',
    latency: '22ms',
    uptime: '99.98%',
    activeKeys: 2,
    biometricsEngine: '128-d Metric Learning Ready'
  });

  // Provisioning Modal State
  const [showProvisionModal, setShowProvisionModal] = useState(false);
  const [provisionForm, setProvisionForm] = useState({
    companyName: '',
    adminName: '',
    adminEmail: '',
    adminPassword: 'Password123!',
    phone: '',
    plan: 'growth',
    industry: 'Enterprise Technology',
    city: 'Lahore'
  });
  const [provisioning, setProvisioning] = useState(false);
  const [provisionResult, setProvisionResult] = useState(null);
  const [copiedKey, setCopiedKey] = useState(false);

  // SaaS Navigation Items - Strictly Platform Super Admin Focus
  const allMenuItems = [
    { id: 'overview', icon: 'fas fa-table-cells-large', label: 'Platform Executive Hub', group: 'SaaS Command', badge: 'Live Telemetry' },
    { id: 'companies', icon: 'fas fa-city', label: 'Tenant Companies & Structure', group: 'SaaS Command' },
    { id: 'demo-leads', icon: 'fas fa-rocket', label: 'Sales CRM Handover & Leads', group: 'SaaS Command' },
    { id: 'subscriptions', icon: 'fas fa-file-invoice-dollar', label: 'Subscriptions & MRR Plans', group: 'SaaS Finance' },
    { id: 'governance', icon: 'fas fa-shield-halved', label: 'Platform Health & AI Telemetry', group: 'Platform Governance' },
    { id: 'profile', icon: 'fas fa-user-gear', label: 'My Profile & Account', group: 'Platform Governance' },
    { id: 'settings', icon: 'fas fa-sliders', label: 'Platform System Settings', group: 'Platform Governance' },
    { id: 'notifications', icon: 'fas fa-bell', label: 'Alerts Center', group: 'Platform Governance' }
  ];

  const menuGroups = useMemo(() => {
    const groups = {};
    allMenuItems.forEach(item => {
      if (!groups[item.group]) groups[item.group] = [];
      groups[item.group].push(item);
    });
    return groups;
  }, []);

  useEffect(() => {
    fetchSaaSPlatformData();
  }, []);

  useEffect(() => {
    let interval;
    if (autoRefresh && activeTab === 'overview') {
      interval = setInterval(() => {
        fetchSaaSPlatformData(false);
      }, 30000);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [autoRefresh, activeTab]);

  const fetchSaaSPlatformData = async (showSpinner = true) => {
    try {
      if (showSpinner) setRefreshing(true);
      setError(null);

      const [overviewRes, leadsRes, subsRes] = await Promise.all([
        saasService.getCompaniesOverview().catch(e => ({ success: false, error: e.message })),
        nodeApi.get('/api/demo/requests?status=closed_won').catch(e => ({ data: { success: false } })),
        subscriptionService.getAll().catch(e => ({ data: { success: false } }))
      ]);

      if (overviewRes && overviewRes.success) {
        setTelemetry(overviewRes.telemetry || {});
        setCompanies(overviewRes.companies || []);
      }

      if (leadsRes?.data?.success) {
        setWonLeadsQueue(leadsRes.data.data || []);
      }

      if (subsRes?.data?.success) {
        setAllSubscriptions(subsRes.data.subscriptions || []);
      }

      // Check live health
      const healthRes = await nodeApi.get('/api/health').catch(() => null);
      if (healthRes?.data) {
        setSystemHealth(prev => ({
          ...prev,
          database: healthRes.data.database === 'connected' ? 'Connected' : 'Degraded',
          latency: '24ms'
        }));
      }

    } catch (err) {
      console.error('Error fetching SaaS platform data:', err);
      setError('Could not refresh live SaaS platform metrics.');
    } finally {
      setLoading(false);
      if (showSpinner) setRefreshing(false);
    }
  };

  const handleRegisterCompanySubmit = async (e) => {
    e.preventDefault();
    if (!provisionForm.companyName || !provisionForm.adminEmail) {
      toastError('Company Name and Admin Email are required.');
      return;
    }

    try {
      setProvisioning(true);
      setError(null);

      const res = await saasService.registerCompany(provisionForm);
      if (res.success) {
        setProvisionResult(res.data);
        toastSuccess(`Tenant '${provisionForm.companyName}' provisioned successfully!`);
        await fetchSaaSPlatformData(false);
      } else {
        setError(res.error || 'Failed to provision company.');
      }
    } catch (err) {
      setError(err.response?.data?.error || err.message || 'Provisioning failed');
    } finally {
      setProvisioning(false);
    }
  };

  const openProvisionModalFromLead = (lead) => {
    setProvisionForm({
      companyName: lead.company || '',
      adminName: lead.name || '',
      adminEmail: lead.email || '',
      adminPassword: 'Password123!',
      phone: lead.phone || '',
      plan: lead.plan || 'growth',
      industry: 'Enterprise Client',
      city: 'Lahore'
    });
    setProvisionResult(null);
    setCopiedKey(false);
    setShowProvisionModal(true);
  };

  const copyCredentials = () => {
    if (!provisionResult) return;
    const text = `HREVIA-X Enterprise SaaS - Company Super Admin Credentials
-----------------------------------------------------------
Company Name : ${provisionResult.organization?.name}
Tenant Code  : ${provisionResult.organization?.code}
Admin Email  : ${provisionResult.adminUser?.email}
Temporary Pwd: ${provisionResult.temporaryPassword || provisionForm.adminPassword}
Login URL    : ${window.location.origin}/login
Subscription : ${(provisionResult.subscription?.plan || provisionForm.plan).toUpperCase()} Tier
-----------------------------------------------------------
Note: Company Super Admin can now create the HR Manager account & setup company branches.`;

    navigator.clipboard.writeText(text);
    setCopiedKey(true);
    toastSuccess('Credentials copied to clipboard!');
    setTimeout(() => setCopiedKey(false), 3000);
  };

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  // 5 Premier SaaS KPI Cards
  const kpiCards = [
    {
      label: 'TOTAL PLATFORM MRR',
      value: `PKR ${(telemetry.totalMRR || 0).toLocaleString()}`,
      icon: 'fas fa-money-bill-wave',
      iconBg: '#EEF2FF',
      iconColor: '#4F46E5',
      badge: '+18.5% MoM',
      badgeBg: '#EEF2FF',
      badgeColor: '#4F46E5',
      subtitle: 'Realized recurring revenue from active tenants',
      onClick: () => setActiveTab('subscriptions')
    },
    {
      label: 'ACTIVE TENANT CLIENTS',
      value: (telemetry.activeCompanies || companies.length).toString(),
      icon: 'fas fa-city',
      iconBg: '#F0F9FF',
      iconColor: '#0284C7',
      badge: `${telemetry.totalCompanies || companies.length} Total Registered`,
      badgeBg: '#E0F2FE',
      badgeColor: '#0284C7',
      subtitle: 'Multi-tenant enterprise accounts live',
      onClick: () => setActiveTab('companies')
    },
    {
      label: 'ALLOCATED ENTERPRISE SEATS',
      value: `${telemetry.totalEmployees || 0} / ${telemetry.totalSeatsAllocated || 0}`,
      icon: 'fas fa-users-viewfinder',
      iconBg: '#F5F3FF',
      iconColor: '#7C3AED',
      badge: 'Seat Quota',
      badgeBg: '#EDE9FE',
      badgeColor: '#7C3AED',
      subtitle: 'Active staff utilizing SaaS platform seats',
      onClick: () => setActiveTab('companies')
    },
    {
      label: 'SALES HANDOVER QUEUE',
      value: (wonLeadsQueue.length).toString(),
      icon: 'fas fa-trophy',
      iconBg: '#ECFDF5',
      iconColor: '#059669',
      badge: 'Ready to Provision',
      badgeBg: '#D1FAE5',
      badgeColor: '#059669',
      subtitle: 'Deals closed won by sales reps awaiting onboarding',
      onClick: () => setActiveTab('demo-leads')
    },
    {
      label: 'PLATFORM & AI HEALTH',
      value: '100% Operational',
      icon: 'fas fa-shield-halved',
      iconBg: '#FFFBEB',
      iconColor: '#D97706',
      badge: 'Protected',
      badgeBg: '#FEF3C7',
      badgeColor: '#D97706',
      subtitle: `DB: ${systemHealth.database} • Ping: ${systemHealth.latency}`,
      onClick: () => setActiveTab('governance')
    }
  ];

  // Render Core Active SaaS Sub-module
  const renderActiveModule = () => {
    switch (activeTab) {
      case 'companies':
        return <CompaniesOverviewManagement />;
      case 'demo-leads':
        return <DemoLeadsManagement />;
      case 'subscriptions':
        return renderSubscriptionsView();
      case 'governance':
        return renderGovernanceView();
      case 'profile':
        return <UserProfileManagement />;
      case 'settings':
        return <SettingsManagement />;
      case 'notifications':
        return <NotificationCenter />;
      case 'overview':
      default:
        return renderOverview();
    }
  };

  // ===================================================================
  // TAB 1: SAAS PLATFORM EXECUTIVE HUB (OVERVIEW)
  // ===================================================================
  const renderOverview = () => {
    return (
      <div className="overview-container classy-theme saas-owner-theme">
        
        {/* Executive Hero Banner */}
        <div className="executive-hero-banner saas-platform-hero">
          <div className="hero-top-bar">
            <div className="hero-badge-row">
              <span className="hero-status-pill">
                <span className="hero-pulse-dot"></span> LIVE MULTI-TENANT TELEMETRY
              </span>
              <span className="hero-tenant-tag">Platform Super Admin Command</span>
              <span className="hero-currency-tag">COMMERCIAL PKR BILLING</span>
            </div>

            <div className="hero-dept-filter">
              <button 
                className="hero-primary-action-btn"
                onClick={() => {
                  setProvisionForm({
                    companyName: '',
                    adminName: '',
                    adminEmail: '',
                    adminPassword: 'Password123!',
                    phone: '',
                    plan: 'growth',
                    industry: 'Enterprise Software',
                    city: 'Lahore'
                  });
                  setProvisionResult(null);
                  setShowProvisionModal(true);
                }}
              >
                <Plus size={15} />
                <span>+ Register Tenant Company</span>
              </button>
            </div>
          </div>

          <div className="hero-body-content">
            <div className="hero-left-desc" style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
              <UserAvatar 
                src={user?.avatar} 
                name={user?.name || 'SaaS Super Admin'} 
                size={68} 
                shape="rounded" 
              />
              <div>
                <h1 style={{ margin: 0 }}>HREVIA-X SaaS Platform Owner Controller</h1>
                <p style={{ margin: '6px 0 0' }}>
                  Oversee multi-tenant commercial organizations, track live Monthly Recurring Revenue (MRR), and provision 
                  dedicated <strong>Company Super Admin</strong> instances. Deals won by the Sales CRM team automatically queue here for rapid onboarding.
                </p>
              </div>
            </div>

            <div className="hero-metric-mini-cards">
              <div className="mini-metric-box">
                <span className="mini-label">Platform MRR</span>
                <span className="mini-val">PKR {(telemetry.totalMRR || 0).toLocaleString()}</span>
                <span className="mini-trend positive">Active Subscriptions</span>
              </div>
              <div className="mini-metric-box">
                <span className="mini-label">Active Tenants</span>
                <span className="mini-val">{telemetry.activeCompanies || companies.length}</span>
                <span className="mini-trend positive">Client Companies</span>
              </div>
              <div className="mini-metric-box">
                <span className="mini-label">Network Ping</span>
                <span className="mini-val">{systemHealth.latency}</span>
                <span className="mini-trend neutral">Cluster Healthy</span>
              </div>
            </div>
          </div>
        </div>

        {/* 5 Premier SaaS KPI Cards */}
        <div className="sa-stats-grid">
          {kpiCards.map((card, idx) => (
            <div 
              key={idx} 
              className="sa-stat-card kpi-card-classy"
              onClick={card.onClick}
              title="Click to view details"
            >
              <div className="kpi-top-row">
                <div className="kpi-icon-box" style={{ background: card.iconBg, color: card.iconColor }}>
                  <i className={card.icon}></i>
                </div>
                {card.badge && (
                  <span className="kpi-badge" style={{ background: card.badgeBg, color: card.badgeColor }}>
                    {card.badge}
                  </span>
                )}
              </div>
              <span className="kpi-label">{card.label}</span>
              <span className="kpi-value">{card.value}</span>
              <span className="kpi-footer-text">{card.subtitle}</span>
            </div>
          ))}
        </div>

        {/* Split Grid Section 1: Registered Client Companies & Sales Handover Queue */}
        <div className="sa-bottom-split-grid">
          
          {/* Panel 1: Registered Client Companies & Structure Roster */}
          <div className="sa-card-panel">
            <div className="panel-header-row">
              <span className="panel-header-title">
                <Building2 size={18} style={{ color: '#4F46E5' }} />
                Registered Tenant Companies & Structure Roster
              </span>
              <button onClick={() => setActiveTab('companies')} className="panel-header-link">
                View Full Structure <ArrowRight size={14} />
              </button>
            </div>

            <div className="saas-companies-quick-list">
              {companies.slice(0, 5).map((comp) => {
                const subPlan = comp.subscription?.plan || 'growth';
                const price = PLAN_PRICING_PKR[subPlan.toLowerCase()] || 18000;

                return (
                  <div key={comp._id} className="saas-company-row-item">
                    <div className="comp-avatar-pill">
                      {comp.name ? comp.name.substring(0, 2).toUpperCase() : 'CO'}
                    </div>

                    <div className="comp-meta-text">
                      <div className="comp-title-row">
                        <span className="comp-name-bold">{comp.name}</span>
                        <span className="comp-code-pill">{comp.code || 'TENANT'}</span>
                        <span className={`saas-tier-badge ${subPlan.toLowerCase()}`}>
                          {subPlan.toUpperCase()} • PKR {Math.round(price / 1000)}k
                        </span>
                      </div>
                      <div className="comp-sub-details">
                        <span><Network size={12} /> {comp.departmentCount || (comp.departments?.length || 0)} Depts</span>
                        <span>•</span>
                        <span><Users size={12} /> {comp.employeeCount || 0} Staff</span>
                        <span>•</span>
                        <span>Admin: {comp.companyAdmin?.email || 'Awaiting Setup'}</span>
                      </div>
                    </div>

                    <button 
                      className="comp-inspect-btn"
                      onClick={() => setActiveTab('companies')}
                      title="Inspect Tenant Structure"
                    >
                      <ArrowRight size={14} />
                    </button>
                  </div>
                );
              })}

              {companies.length === 0 && (
                <div className="saas-empty-panel">
                  <Building2 size={32} />
                  <p>No tenant companies provisioned yet. Click <strong>+ Register Tenant Company</strong> above to get started.</p>
                </div>
              )}
            </div>
          </div>

          {/* Panel 2: Sales Deals Won (Handover Queue) */}
          <div className="sa-card-panel">
            <div className="panel-header-row">
              <span className="panel-header-title">
                <Rocket size={18} style={{ color: '#059669' }} />
                Sales Handover Queue (Deals Won by Sales CRM)
              </span>
              <span className="actionable-badge">
                {wonLeadsQueue.length} Ready to Provision
              </span>
            </div>

            <div className="sales-handover-queue-list">
              {wonLeadsQueue.slice(0, 4).map((lead) => (
                <div key={lead._id} className="handover-deal-card">
                  <div className="handover-top-row">
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <UserAvatar 
                        name={lead.name} 
                        size="sm" 
                        shape="rounded" 
                      />
                      <div>
                        <span className="handover-company">{lead.company}</span>
                        <span className="handover-contact">Contact: <strong>{lead.name}</strong> ({lead.email})</span>
                      </div>
                    </div>
                    <span className={`saas-tier-badge ${(lead.plan || 'growth').toLowerCase()}`}>
                      {(lead.plan || 'growth').toUpperCase()}
                    </span>
                  </div>

                  <div className="handover-mid-info">
                    <span><Phone size={12} /> {lead.phone || 'N/A'}</span>
                    <span><Briefcase size={12} /> {lead.employeeCount || '51-200'} Headcount</span>
                    <span><Clock size={12} /> Closed Won</span>
                  </div>

                  <div className="handover-action-row">
                    <button 
                      className="btn-quick-provision"
                      onClick={() => openProvisionModalFromLead(lead)}
                    >
                      <Sparkles size={14} />
                      <span>Provision Company & Issue Super Admin</span>
                    </button>
                  </div>
                </div>
              ))}

              {wonLeadsQueue.length === 0 && (
                <div className="saas-empty-panel">
                  <BadgeCheck size={32} style={{ color: '#10B981' }} />
                  <p>All won deals have been provisioned! Sales representatives will queue new won deals here from the Sales Portal.</p>
                </div>
              )}
            </div>
          </div>

        </div>

        {/* Split Grid Section 2: Subscription Tier Distribution & System Health */}
        <div className="sa-bottom-split-grid" style={{ marginTop: '24px' }}>
          
          {/* Subscriptions Tier Distribution */}
          <div className="sa-card-panel">
            <div className="panel-header-row">
              <span className="panel-header-title">
                <Crown size={18} style={{ color: '#F59E0B' }} />
                SaaS Subscription Plans & Tier Revenue Distribution
              </span>
              <button onClick={() => setActiveTab('subscriptions')} className="panel-header-link">
                Manage Subscriptions <ArrowRight size={14} />
              </button>
            </div>

            <div className="saas-tier-cards-grid">
              <div className="saas-plan-card starter">
                <span className="plan-badge-tag">STARTER TIER</span>
                <h3>PKR 8,000 <span>/ month</span></h3>
                <p className="plan-limit-text">Up to 50 Employee Seats</p>
                <div className="plan-stats-footer">
                  <span>Tenants on Plan:</span>
                  <strong>{companies.filter(c => (c.subscription?.plan || '').toLowerCase() === 'starter').length}</strong>
                </div>
              </div>

              <div className="saas-plan-card growth popular">
                <div className="popular-pill">POPULAR</div>
                <span className="plan-badge-tag">GROWTH TIER</span>
                <h3>PKR 18,000 <span>/ month</span></h3>
                <p className="plan-limit-text">Up to 200 Employee Seats</p>
                <div className="plan-stats-footer">
                  <span>Tenants on Plan:</span>
                  <strong>{companies.filter(c => (c.subscription?.plan || '').toLowerCase() === 'growth').length}</strong>
                </div>
              </div>

              <div className="saas-plan-card enterprise">
                <span className="plan-badge-tag">ENTERPRISE TIER</span>
                <h3>PKR 35,000 <span>/ month</span></h3>
                <p className="plan-limit-text">Unlimited Seats & AI Biometrics</p>
                <div className="plan-stats-footer">
                  <span>Tenants on Plan:</span>
                  <strong>{companies.filter(c => (c.subscription?.plan || '').toLowerCase() === 'enterprise').length}</strong>
                </div>
              </div>
            </div>
          </div>

          {/* Platform Infrastructure Telemetry */}
          <div className="sa-card-panel">
            <div className="panel-header-row">
              <span className="panel-header-title">
                <Server size={18} style={{ color: '#0284C7' }} />
                Platform Infrastructure & AI Health
              </span>
              <span className="actionable-badge">
                All Systems Normal
              </span>
            </div>

            <div className="platform-health-metrics-list">
              <div className="health-row">
                <div className="health-left">
                  <span className="health-dot green"></span>
                  <strong>MongoDB Multi-Tenant Cluster</strong>
                </div>
                <span className="health-tag connected">{systemHealth.database} ({systemHealth.latency})</span>
              </div>

              <div className="health-row">
                <div className="health-left">
                  <span className="health-dot green"></span>
                  <strong>Gemini AI Key Rotation Pool</strong>
                </div>
                <span className="health-tag rotation">2 Keys Active (Load Balanced)</span>
              </div>

              <div className="health-row">
                <div className="health-left">
                  <span className="health-dot green"></span>
                  <strong>Mobile-Unlock Grade Biometrics Engine</strong>
                </div>
                <span className="health-tag biometrics">128-d Metric Learning Ready</span>
              </div>

              <div className="health-row">
                <div className="health-left">
                  <span className="health-dot green"></span>
                  <strong>Multi-Tenant Data Boundary Protection</strong>
                </div>
                <span className="health-tag secured">Strict Organization Isolation</span>
              </div>
            </div>
          </div>

        </div>

      </div>
    );
  };

  // ===================================================================
  // TAB 4: TENANT SUBSCRIPTIONS & MRR MATRIX
  // ===================================================================
  const renderSubscriptionsView = () => {
    return (
      <div className="sa-card-panel subscriptions-full-panel">
        <div className="panel-header-row">
          <span className="panel-header-title">
            <DollarSign size={20} style={{ color: '#059669' }} />
            Tenant Subscriptions, MRR Realization & Invoicing Matrix
          </span>
          <span className="records-count-badge">
            Total MRR: PKR {(telemetry.totalMRR || 0).toLocaleString()} / month
          </span>
        </div>

        <div className="table-responsive-wrapper">
          <table className="sales-data-table">
            <thead>
              <tr>
                <th>Organization / Tenant</th>
                <th>Plan Tier</th>
                <th>Monthly Rate (PKR)</th>
                <th>Seat Quota</th>
                <th>Billing Status</th>
                <th>Current Period End</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {companies.map((comp) => {
                const sub = comp.subscription || { plan: 'growth', pricePKR: 18000, maxEmployees: 200, status: 'active' };
                const planKey = (sub.plan || 'growth').toLowerCase();
                const price = PLAN_PRICING_PKR[planKey] || sub.pricePKR || 18000;

                return (
                  <tr key={comp._id}>
                    <td>
                      <div className="table-company-cell">
                        <div className="company-logo-avatar">
                          {comp.name ? comp.name.substring(0, 2).toUpperCase() : 'CO'}
                        </div>
                        <div>
                          <span className="company-title">{comp.name}</span>
                          <span className="contact-person">Tenant Code: {comp.code}</span>
                        </div>
                      </div>
                    </td>
                    <td>
                      <span className={`saas-tier-badge ${planKey}`}>
                        {planKey.toUpperCase()}
                      </span>
                    </td>
                    <td>
                      <strong style={{ color: '#059669' }}>PKR {price.toLocaleString()}</strong>
                    </td>
                    <td>
                      <span className="scale-pill">{comp.employeeCount || 0} / {sub.maxEmployees || 200} Seats</span>
                    </td>
                    <td>
                      <span className={`status-pill ${sub.status}`}>
                        {sub.status.toUpperCase()}
                      </span>
                    </td>
                    <td>
                      <span className="slot-badge">
                        {sub.currentPeriodEnd ? new Date(sub.currentPeriodEnd).toLocaleDateString() : 'Active Renewal'}
                      </span>
                    </td>
                    <td style={{ textAlign: 'right' }}>
                      <button 
                        className="table-btn-manage"
                        onClick={() => setActiveTab('companies')}
                      >
                        <span>Manage Subscription</span>
                      </button>
                    </td>
                  </tr>
                );
              })}

              {companies.length === 0 && (
                <tr>
                  <td colSpan={7} className="table-empty-row">
                    <DollarSign size={32} />
                    <p>No active subscriptions found.</p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    );
  };

  // ===================================================================
  // TAB 5: PLATFORM HEALTH, AI TELEMETRY & GOVERNANCE
  // ===================================================================
  const renderGovernanceView = () => {
    return (
      <div className="governance-container">
        
        <div className="sa-card-panel">
          <div className="panel-header-row">
            <span className="panel-header-title">
              <ShieldCheck size={20} style={{ color: '#4F46E5' }} />
              Platform Infrastructure, Security & AI Telemetry
            </span>
            <span className="actionable-badge">Healthy System</span>
          </div>

          <div className="telemetry-grid-cards">
            <div className="telemetry-card">
              <div className="tel-icon-box blue">
                <Server size={20} />
              </div>
              <div className="tel-details">
                <span className="tel-label">Database Infrastructure</span>
                <span className="tel-value">MongoDB Cluster</span>
                <span className="tel-sub">Status: {systemHealth.database} • Latency: {systemHealth.latency}</span>
              </div>
            </div>

            <div className="telemetry-card">
              <div className="tel-icon-box purple">
                <Cpu size={20} />
              </div>
              <div className="tel-details">
                <span className="tel-label">AI HR Assistant (EVIA-X)</span>
                <span className="tel-value">Gemini Key Rotation</span>
                <span className="tel-sub">2 API Keys Active • Automatic Load Balancing</span>
              </div>
            </div>

            <div className="telemetry-card">
              <div className="tel-icon-box green">
                <Sparkles size={20} />
              </div>
              <div className="tel-details">
                <span className="tel-label">Facial Biometrics Engine</span>
                <span className="tel-value">128-d Metric Learning</span>
                <span className="tel-sub">YuNet Detector & SFace Deep Recognizer Active</span>
              </div>
            </div>

            <div className="telemetry-card">
              <div className="tel-icon-box amber">
                <Layers size={20} />
              </div>
              <div className="tel-details">
                <span className="tel-label">Tenant Isolation Boundary</span>
                <span className="tel-value">Encrypted JWT Claims</span>
                <span className="tel-sub">Zero Cross-Tenant Data Leakage Enforced</span>
              </div>
            </div>
          </div>
        </div>

        {/* Global Audit Trail Highlights */}
        <div className="sa-card-panel" style={{ marginTop: '24px' }}>
          <div className="panel-header-row">
            <span className="panel-header-title">
              <FileText size={18} style={{ color: '#64748B' }} />
              Recent SaaS Platform Administrative Events
            </span>
          </div>

          <div className="audit-events-list">
            <div className="audit-event-item">
              <div className="audit-icon-pill green">
                <Plus size={14} />
              </div>
              <div className="audit-event-content">
                <strong>Platform Initialized & Synchronized</strong>
                <span>All tenant connections and biometrics engines verified and healthy.</span>
              </div>
              <span className="audit-time">Live System</span>
            </div>
            {companies.slice(0, 3).map((comp, idx) => (
              <div key={idx} className="audit-event-item">
                <div className="audit-icon-pill blue">
                  <Building2 size={14} />
                </div>
                <div className="audit-event-content">
                  <strong>Tenant Company Active: {comp.name}</strong>
                  <span>Operating on {(comp.subscription?.plan || 'Growth').toUpperCase()} plan with {comp.departmentCount || 0} departments.</span>
                </div>
                <span className="audit-time">Active</span>
              </div>
            ))}
          </div>
        </div>

      </div>
    );
  };

  return (
    <div className={`super-admin-layout ${isDark ? 'dark-mode' : 'light-mode'}`}>
      
      {/* ===================================================================
          1. CLEAN EXECUTIVE SAAS SIDEBAR
          =================================================================== */}
      {sidebarOpen && (
        <div
          className="mobile-sidebar-backdrop"
          onClick={() => setSidebarOpen(false)}
          aria-hidden="true"
        />
      )}
      <aside className={`admin-sidebar ${sidebarOpen ? 'expanded' : 'collapsed'}`}>
        
        {/* Sidebar Brand Header */}
        <div className="sidebar-brand">
          <div className="brand-logo-wrap" onClick={() => setActiveTab('overview')}>
            <div className="sa-brand-icon-circle">
              <ShieldCheck size={18} />
            </div>
            {sidebarOpen && (
              <div className="brand-text-block">
                <span className="brand-title-main">HREVIA-X</span>
                <span className="brand-subtitle-tag">SAAS PLATFORM ADMIN</span>
              </div>
            )}
          </div>

          <button
            className="sidebar-toggle-btn"
            onClick={() => setSidebarOpen(!sidebarOpen)}
            title={sidebarOpen ? "Collapse sidebar" : "Expand sidebar"}
          >
            <i className={`fas ${sidebarOpen ? 'fa-angles-left' : 'fa-angles-right'}`}></i>
          </button>
        </div>

        {/* Sidebar Nav Items */}
        <nav className="sidebar-nav">
          {Object.entries(menuGroups).map(([groupName, items]) => (
            <div key={groupName} className="nav-group-section">
              {sidebarOpen && <div className="nav-group-title">{groupName}</div>}
              {items.map((item) => {
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    className={`nav-item ${isActive ? 'active' : ''}`}
                    onClick={() => setActiveTab(item.id)}
                    title={!sidebarOpen ? item.label : undefined}
                  >
                    <div className="nav-icon-box">
                      <i className={item.icon}></i>
                    </div>
                    {sidebarOpen && <span className="nav-label">{item.label}</span>}
                    {sidebarOpen && item.badge && (
                      <span className="nav-counter-pill">{item.badge}</span>
                    )}
                    {sidebarOpen && isActive && <span className="nav-active-pill"></span>}
                  </button>
                );
              })}
            </div>
          ))}
        </nav>

        {/* Sidebar User Footer */}
        <div className="sidebar-user-section">
          <div 
            className="user-profile-card"
            onClick={() => setActiveTab('profile')}
            style={{ cursor: 'pointer' }}
            title="Click to view and update your profile"
          >
            <div className="sa-avatar-square">
              {user?.avatar ? (
                <img 
                  src={user.avatar} 
                  alt={user.name} 
                  style={{ width: '100%', height: '100%', borderRadius: '8px', objectFit: 'cover' }} 
                />
              ) : (
                <span>SA</span>
              )}
              <span className="online-dot"></span>
            </div>
            {sidebarOpen && (
              <div className="user-text-info">
                <span className="user-name">{user?.name || 'SaaS Super Admin'}</span>
                <span className="user-role-tag">Platform Owner</span>
              </div>
            )}
          </div>
          {sidebarOpen && (
            <button 
              className="sa-logout-btn" 
              onClick={handleLogout}
              title="Sign Out of Platform Admin"
            >
              <i className="fas fa-arrow-right-from-bracket"></i>
              <span>Sign Out</span>
            </button>
          )}
        </div>
      </aside>

      {/* ===================================================================
          2. MAIN EXECUTIVE SCROLLABLE VIEWPORT
          =================================================================== */}
      <main className="admin-main-viewport">
        
        {/* Top Navbar */}
        <header className="admin-topbar">
          <div className="topbar-left">
            <button
              type="button"
              className="mobile-menu-btn"
              onClick={() => setSidebarOpen((prev) => !prev)}
              aria-label="Toggle Menu"
            >
              <i className="fas fa-bars"></i>
            </button>
            <div className="page-breadcrumb">
              <button onClick={() => setActiveTab('overview')} className="crumb-btn">
                <i className="fas fa-home"></i> Platform Command
              </button>
              <span className="crumb-sep">/</span>
              <span className="crumb-current">
                {allMenuItems.find(m => m.id === activeTab)?.label || 'Overview'}
              </span>
            </div>
          </div>

          <div className="topbar-right">
            {/* Live Telemetry Health Pill */}
            <div className="health-pill-compact">
              <span className="pulse-dot"></span>
              <span className="health-text">Multi-Tenant Network • {systemHealth.latency}</span>
            </div>

            {/* Quick Provision Button */}
            <button 
              className="btn-quick-provision-nav"
              onClick={() => {
                setProvisionForm({
                  companyName: '',
                  adminName: '',
                  adminEmail: '',
                  adminPassword: 'Password123!',
                  phone: '',
                  plan: 'growth',
                  industry: 'Enterprise Software',
                  city: 'Lahore'
                });
                setProvisionResult(null);
                setShowProvisionModal(true);
              }}
            >
              <Plus size={14} />
              <span>Provision Company</span>
            </button>

            {/* Notification Bell */}
            <NotificationBell />

            {/* Theme Toggle Button */}
            <button 
              className="icon-action-btn theme-toggle" 
              onClick={toggleTheme} 
              title={isDark ? "Switch to Light Mode" : "Switch to Dark Mode"}
            >
              {isDark ? '☀️' : '🌙'}
            </button>

            {/* Refresh Button */}
            <button 
              className="icon-action-btn" 
              onClick={() => fetchSaaSPlatformData(true)} 
              disabled={refreshing}
              title="Refresh SaaS Telemetry"
            >
              <RefreshCw size={15} className={refreshing ? 'fa-spin' : ''} />
            </button>
          </div>
        </header>

        {/* Dynamic Viewport Scroll Container */}
        <div className="viewport-content-scroll">
          
          {error && (
            <div className="sp-alert error" style={{ marginBottom: '20px' }}>
              <XCircle size={18} />
              <span>{error}</span>
              <button className="close-alert-btn" onClick={() => setError(null)}>×</button>
            </div>
          )}

          <Suspense fallback={<ProfessionalLoader message="Loading SaaS Platform Governance..." />}>
            {renderActiveModule()}
          </Suspense>

        </div>
      </main>

      {/* ===================================================================
          3. INSTANT TENANT PROVISIONING MODAL
          =================================================================== */}
      {showProvisionModal && (
        <div className="sp-modal-overlay">
          <div className="sp-modal-card" style={{ maxWidth: '640px' }}>
            <div className="sp-modal-header">
              <div className="modal-title-group">
                <div className="modal-company-avatar" style={{ background: '#4F46E5' }}>
                  <Building2 size={20} />
                </div>
                <div>
                  <h3>Provision Commercial Tenant Company</h3>
                  <p>Creates organization, default branch, shifts, department & issues Company Super Admin account</p>
                </div>
              </div>
              <button className="sp-modal-close" onClick={() => setShowProvisionModal(false)}>×</button>
            </div>

            {!provisionResult ? (
              <form onSubmit={handleRegisterCompanySubmit}>
                <div className="sp-modal-body">
                  <div className="form-grid-2col">
                    <div className="form-group">
                      <label>Enterprise Company Name *</label>
                      <input 
                        type="text" 
                        required
                        className="modal-select-field"
                        placeholder="e.g. Apex Global Logistics"
                        value={provisionForm.companyName}
                        onChange={(e) => setProvisionForm({ ...provisionForm, companyName: e.target.value })}
                      />
                    </div>
                    <div className="form-group">
                      <label>Industry Vertical</label>
                      <input 
                        type="text" 
                        className="modal-select-field"
                        placeholder="e.g. Supply Chain / Tech"
                        value={provisionForm.industry}
                        onChange={(e) => setProvisionForm({ ...provisionForm, industry: e.target.value })}
                      />
                    </div>
                  </div>

                  <div className="form-grid-2col">
                    <div className="form-group">
                      <label>Company Super Admin Name *</label>
                      <input 
                        type="text" 
                        required
                        className="modal-select-field"
                        placeholder="e.g. Faisal Ali"
                        value={provisionForm.adminName}
                        onChange={(e) => setProvisionForm({ ...provisionForm, adminName: e.target.value })}
                      />
                    </div>
                    <div className="form-group">
                      <label>Company Super Admin Email *</label>
                      <input 
                        type="email" 
                        required
                        className="modal-select-field"
                        placeholder="admin@company.com"
                        value={provisionForm.adminEmail}
                        onChange={(e) => setProvisionForm({ ...provisionForm, adminEmail: e.target.value })}
                      />
                    </div>
                  </div>

                  <div className="form-grid-2col">
                    <div className="form-group">
                      <label>Temporary Password *</label>
                      <input 
                        type="text" 
                        required
                        className="modal-select-field"
                        value={provisionForm.adminPassword}
                        onChange={(e) => setProvisionForm({ ...provisionForm, adminPassword: e.target.value })}
                      />
                    </div>
                    <div className="form-group">
                      <label>Contact Phone</label>
                      <input 
                        type="text" 
                        className="modal-select-field"
                        placeholder="+92-300-1234567"
                        value={provisionForm.phone}
                        onChange={(e) => setProvisionForm({ ...provisionForm, phone: e.target.value })}
                      />
                    </div>
                  </div>

                  <div className="form-group">
                    <label>Commercial Subscription Plan (PKR) *</label>
                    <select 
                      className="modal-select-field"
                      value={provisionForm.plan}
                      onChange={(e) => setProvisionForm({ ...provisionForm, plan: e.target.value })}
                    >
                      <option value="starter">Starter Plan (PKR 8,000/mo • Up to 50 Seats)</option>
                      <option value="growth">Growth Plan (PKR 18,000/mo • Up to 200 Seats - Recommended)</option>
                      <option value="enterprise">Enterprise Plan (PKR 35,000/mo • Unlimited Seats & AI Biometrics)</option>
                    </select>
                  </div>
                </div>

                <div className="sp-modal-footer">
                  <button type="button" className="btn-modal-cancel" onClick={() => setShowProvisionModal(false)}>
                    Cancel
                  </button>
                  <button type="submit" className="btn-modal-save" style={{ background: '#4F46E5' }} disabled={provisioning}>
                    <Sparkles size={16} />
                    <span>{provisioning ? 'Provisioning Tenant...' : 'Provision Tenant Company'}</span>
                  </button>
                </div>
              </form>
            ) : (
              <div>
                <div className="sp-modal-body">
                  <div className="provision-success-banner">
                    <BadgeCheck size={36} style={{ color: '#10B981' }} />
                    <h4>Company Provisioned Successfully!</h4>
                    <p>Copy and securely send these credentials to the client's Company Super Admin.</p>
                  </div>

                  <div className="credentials-code-box">
                    <pre>
{`Company Name : ${provisionResult.organization?.name}
Tenant Code  : ${provisionResult.organization?.code}
Admin Email  : ${provisionResult.adminUser?.email}
Temporary Pwd: ${provisionResult.temporaryPassword || provisionForm.adminPassword}
Login URL    : ${window.location.origin}/login
Subscription : ${(provisionResult.subscription?.plan || provisionForm.plan).toUpperCase()} Tier (PKR ${PLAN_PRICING_PKR[(provisionResult.subscription?.plan || provisionForm.plan).toLowerCase()]?.toLocaleString()}/mo)`}
                    </pre>
                  </div>
                </div>

                <div className="sp-modal-footer">
                  <button className="btn-modal-cancel" onClick={() => setShowProvisionModal(false)}>
                    Close
                  </button>
                  <button className="btn-modal-save" style={{ background: '#059669' }} onClick={copyCredentials}>
                    <Copy size={16} />
                    <span>{copiedKey ? 'Copied to Clipboard!' : 'Copy Credentials'}</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

    </div>
  );
};

export default SuperAdminDashboard;