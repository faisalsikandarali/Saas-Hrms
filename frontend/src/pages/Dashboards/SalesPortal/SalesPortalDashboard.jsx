import React, { useState, useEffect, useMemo } from 'react';
import { useAuth } from '../../../context/AuthContext';
import { useTheme } from '../../../context/ThemeContext';
import { nodeApi } from '../../../services/api';
import NotificationBell from '../../../components/NotificationBell';
import {
  Rocket,
  Users,
  Calendar,
  Clock,
  Phone,
  Mail,
  Building2,
  CheckCircle2,
  XCircle,
  Search,
  Filter,
  Eye,
  RefreshCw,
  Sparkles,
  ArrowRight,
  ShieldCheck,
  FileText,
  BadgeCheck,
  TrendingUp,
  LayoutGrid,
  Table as TableIcon,
  Trophy,
  PieChart as PieIcon,
  ChevronRight,
  UserCheck,
  Briefcase
} from 'lucide-react';
import UserAvatar from '../../../components/UserAvatar';
import './SalesPortalDashboard.css';

const STAGES = [
  { id: 'new', label: 'New Inquiries', color: '#3B82F6', bg: '#EFF6FF', badgeBg: '#DBEAFE', icon: 'fas fa-inbox' },
  { id: 'contacted', label: 'Contacted', color: '#F59E0B', bg: '#FFFBEB', badgeBg: '#FEF3C7', icon: 'fas fa-phone-volume' },
  { id: 'demo_scheduled', label: 'Demo Scheduled', color: '#8B5CF6', bg: '#F5F3FF', badgeBg: '#EDE9FE', icon: 'fas fa-calendar-check' },
  { id: 'closed_won', label: 'Closed Won (Ready for Provision)', color: '#10B981', bg: '#ECFDF5', badgeBg: '#D1FAE5', icon: 'fas fa-trophy' },
  { id: 'closed_lost', label: 'Closed Lost', color: '#EF4444', bg: '#FEF2F2', badgeBg: '#FEE2E2', icon: 'fas fa-circle-xmark' }
];

const PLAN_PRICING_PKR = {
  starter: 8000,
  growth: 18000,
  enterprise: 35000
};

const SalesPortalDashboard = () => {
  const { user, logout } = useAuth();
  const { isDark, toggleTheme } = useTheme();

  // Layout State
  const [sidebarOpen, setSidebarOpen] = useState(() => (typeof window !== 'undefined' ? window.innerWidth > 768 : true));
  const [activeTab, setActiveTab] = useState('kanban'); // 'kanban', 'table', 'demos', 'won', 'analytics'
  const [autoRefresh, setAutoRefresh] = useState(true);

  // Data States
  const [leads, setLeads] = useState([]);
  const [stats, setStats] = useState({ total: 0, new: 0, contacted: 0, scheduled: 0, closedWon: 0, closedLost: 0 });
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);
  const [successMsg, setSuccessMsg] = useState(null);

  // Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedStage, setSelectedStage] = useState('all');

  // Lead Details & Stage Update Modal
  const [selectedLead, setSelectedLead] = useState(null);
  const [newStatus, setNewStatus] = useState('');
  const [leadNotes, setLeadNotes] = useState('');
  const [updating, setUpdating] = useState(false);

  useEffect(() => {
    fetchLeads();
  }, []);

  useEffect(() => {
    let interval;
    if (autoRefresh) {
      interval = setInterval(() => {
        fetchLeads(false);
      }, 35000);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [autoRefresh]);

  const fetchLeads = async (showSpinner = true) => {
    try {
      if (showSpinner) setRefreshing(true);
      setError(null);

      const res = await nodeApi.get('/api/demo/requests');
      if (res.data?.success) {
        setLeads(res.data.data || []);
        if (res.data.stats) {
          setStats(res.data.stats);
        }
      }
    } catch (err) {
      console.error('Error fetching sales leads:', err);
      setError(err.response?.data?.error || err.message || 'Failed to fetch sales leads');
    } finally {
      setLoading(false);
      if (showSpinner) setRefreshing(false);
    }
  };

  const handleUpdateLeadStatus = async (leadId, targetStatus, notes = null) => {
    try {
      setUpdating(true);
      const res = await nodeApi.patch(`/api/demo/requests/${leadId}/status`, {
        status: targetStatus,
        internalNotes: notes !== null ? notes : selectedLead?.internalNotes
      });

      if (res.data?.success) {
        if (targetStatus === 'closed_won') {
          setSuccessMsg(`🎉 Deal Closed Won! SaaS Super Admin notified to register company & issue Company Super Admin account.`);
        } else {
          setSuccessMsg(`Lead status updated to '${targetStatus.replace('_', ' ').toUpperCase()}'!`);
        }
        setSelectedLead(null);
        await fetchLeads(false);
        setTimeout(() => setSuccessMsg(null), 4500);
      }
    } catch (err) {
      setError(err.response?.data?.error || err.message || 'Failed to update lead status');
    } finally {
      setUpdating(false);
    }
  };

  // Filtered Leads Logic
  const filteredLeads = useMemo(() => {
    return leads.filter(lead => {
      const matchesSearch =
        !searchQuery ||
        lead.company?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        lead.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        lead.email?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        lead.phone?.toLowerCase().includes(searchQuery.toLowerCase());

      let matchesStage = true;
      if (activeTab === 'demos') {
        matchesStage = lead.status === 'demo_scheduled';
      } else if (activeTab === 'won') {
        matchesStage = lead.status === 'closed_won';
      } else if (selectedStage !== 'all') {
        matchesStage = lead.status === selectedStage;
      }

      return matchesSearch && matchesStage;
    });
  }, [leads, searchQuery, selectedStage, activeTab]);

  // Telemetry Financial Computations
  const pipelineMetrics = useMemo(() => {
    let projectedMRR = 0;
    let closedWonMRR = 0;
    const planCounts = { starter: 0, growth: 0, enterprise: 0 };

    leads.forEach(l => {
      const plan = (l.plan || 'growth').toLowerCase();
      const val = PLAN_PRICING_PKR[plan] || 18000;
      if (planCounts[plan] !== undefined) planCounts[plan]++;

      if (l.status === 'closed_won') {
        closedWonMRR += val;
      }
      if (l.status !== 'closed_lost') {
        projectedMRR += val;
      }
    });

    const totalLeads = stats.total || leads.length || 1;
    const wonCount = stats.closedWon || leads.filter(l => l.status === 'closed_won').length;
    const winRate = ((wonCount / totalLeads) * 100).toFixed(1);

    return {
      projectedMRR,
      closedWonMRR,
      winRate,
      planCounts
    };
  }, [leads, stats]);

  // Sidebar Menu Groups
  const sidebarMenuGroups = [
    {
      group: 'Pipeline Command',
      items: [
        { id: 'kanban', label: 'Pipeline Board', icon: 'fas fa-table-columns', badge: `${leads.length} Leads` },
        { id: 'table', label: 'Inquiries Matrix', icon: 'fas fa-table-list' },
        { id: 'demos', label: 'Scheduled Demos', icon: 'fas fa-calendar-check', badge: `${stats.scheduled || 0} Booked` },
        { id: 'won', label: 'Won Deals & Handover', icon: 'fas fa-trophy', badge: `${stats.closedWon || 0} Won` }
      ]
    },
    {
      group: 'Sales Intelligence',
      items: [
        { id: 'analytics', label: 'Conversion & MRR', icon: 'fas fa-chart-line' }
      ]
    }
  ];

  // 5 Top KPI Cards Matching Executive SaaS Layout
  const kpiCards = [
    {
      label: 'TOTAL INBOUND LEADS',
      value: (stats.total || leads.length).toString(),
      icon: 'fas fa-bullseye',
      iconBg: '#EEF2FF',
      iconColor: '#4F46E5',
      badge: 'All Channels',
      badgeBg: '#EEF2FF',
      badgeColor: '#4F46E5',
      subtitle: `PKR ${pipelineMetrics.projectedMRR.toLocaleString()} Projected MRR`,
      onClick: () => { setActiveTab('kanban'); setSelectedStage('all'); }
    },
    {
      label: 'NEW INQUIRIES',
      value: (stats.new || 0).toString(),
      icon: 'fas fa-inbox',
      iconBg: '#F0F9FF',
      iconColor: '#0284C7',
      badge: `${stats.new || 0} Pending`,
      badgeBg: '#E0F2FE',
      badgeColor: '#0284C7',
      subtitle: 'Awaiting initial discovery callback',
      onClick: () => { setActiveTab('kanban'); setSelectedStage('new'); }
    },
    {
      label: 'IN DISCUSSIONS',
      value: (stats.contacted || 0).toString(),
      icon: 'fas fa-phone-volume',
      iconBg: '#FFFBEB',
      iconColor: '#D97706',
      badge: 'Active Talks',
      badgeBg: '#FEF3C7',
      badgeColor: '#D97706',
      subtitle: 'Requirements & scoping calls logged',
      onClick: () => { setActiveTab('kanban'); setSelectedStage('contacted'); }
    },
    {
      label: 'DEMOS BOOKED',
      value: (stats.scheduled || 0).toString(),
      icon: 'fas fa-video',
      iconBg: '#F5F3FF',
      iconColor: '#7C3AED',
      badge: 'High Intent',
      badgeBg: '#EDE9FE',
      badgeColor: '#7C3AED',
      subtitle: 'Live product walkthroughs scheduled',
      onClick: () => { setActiveTab('demos'); setSelectedStage('demo_scheduled'); }
    },
    {
      label: 'DEALS WON (HANDOVER)',
      value: (stats.closedWon || 0).toString(),
      icon: 'fas fa-trophy',
      iconBg: '#ECFDF5',
      iconColor: '#059669',
      badge: `${pipelineMetrics.winRate}% Win Rate`,
      badgeBg: '#D1FAE5',
      badgeColor: '#059669',
      subtitle: `PKR ${pipelineMetrics.closedWonMRR.toLocaleString()}/mo MRR Realized`,
      onClick: () => { setActiveTab('won'); setSelectedStage('closed_won'); }
    }
  ];

  return (
    <div className={`sales-portal-layout ${isDark ? 'dark-mode' : 'light-mode'}`}>
      
      {/* ===================================================================
          1. EXECUTIVE SAAS SIDEBAR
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
          <div className="brand-logo-wrap" onClick={() => setActiveTab('kanban')}>
            <div className="sa-brand-icon-circle sales-accent">
              <Rocket size={18} />
            </div>
            {sidebarOpen && (
              <div className="brand-text-block">
                <span className="brand-title-main">HREVIA-X</span>
                <span className="brand-subtitle-tag sales-badge">SALES COMMAND</span>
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
          {sidebarMenuGroups.map((group) => (
            <div key={group.group} className="nav-group-section">
              {sidebarOpen && <div className="nav-group-title">{group.group}</div>}
              {group.items.map((item) => {
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    className={`nav-item ${isActive ? 'active' : ''}`}
                    onClick={() => {
                      setActiveTab(item.id);
                      if (item.id === 'demos') setSelectedStage('demo_scheduled');
                      else if (item.id === 'won') setSelectedStage('closed_won');
                      else setSelectedStage('all');
                    }}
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
          <div className="user-profile-card">
            <div className="sa-avatar-square sales-avatar">
              {user?.avatar ? (
                <img 
                  src={user.avatar} 
                  alt={user.name} 
                  style={{ width: '100%', height: '100%', borderRadius: '10px', objectFit: 'cover' }} 
                />
              ) : (
                <span>{user?.name ? user.name.substring(0, 2).toUpperCase() : 'SR'}</span>
              )}
              <span className="online-dot"></span>
            </div>
            {sidebarOpen && (
              <div className="user-text-info">
                <span className="user-name">{user?.name || 'Sales Representative'}</span>
                <span className="user-role-tag">SaaS Growth Specialist</span>
              </div>
            )}
          </div>
          {sidebarOpen && (
            <button 
              className="sa-logout-btn" 
              onClick={logout}
              title="Sign out of Sales Desk"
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
              <button onClick={() => { setActiveTab('kanban'); setSelectedStage('all'); }} className="crumb-btn">
                <i className="fas fa-rocket"></i> Sales Command
              </button>
              <span className="crumb-sep">/</span>
              <span className="crumb-current">
                {activeTab === 'kanban' && 'Interactive Pipeline Kanban'}
                {activeTab === 'table' && 'Inbound Inquiries Matrix'}
                {activeTab === 'demos' && 'Scheduled Demos & Walkthroughs'}
                {activeTab === 'won' && 'Closed Won & Super Admin Handovers'}
                {activeTab === 'analytics' && 'Sales Telemetry & MRR Velocity'}
              </span>
            </div>
          </div>

          <div className="topbar-right">
            {/* Live Pipeline Telemetry Health */}
            <div className="health-pill-compact">
              <span className="pulse-dot"></span>
              <span className="health-text">Pipeline Active • 22ms</span>
            </div>

            {/* Read-Only Scope Tag */}
            <div className="tenant-scope-pill" title="Sales desk is read-only to private tenant HRMS data">
              <ShieldCheck size={14} className="scope-icon" />
              <span>Read-Only Scope</span>
            </div>

            {/* Quick Search */}
            <div className="topbar-quick-search">
              <Search size={14} />
              <input 
                type="text" 
                placeholder="Search leads, companies..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
              <span className="search-shortcut">⌘K</span>
            </div>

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
              onClick={() => fetchLeads(true)} 
              disabled={refreshing}
              title="Refresh Pipeline Leads"
            >
              <RefreshCw size={15} className={refreshing ? 'fa-spin' : ''} />
            </button>
          </div>
        </header>

        {/* Dynamic Viewport Scroll Container */}
        <div className="viewport-content-scroll">
          
          {/* Executive Hero Banner */}
          <div className="executive-hero-banner sales-hero">
            <div className="hero-top-bar">
              <div className="hero-badge-row">
                <span className="hero-status-pill">
                  <span className="hero-pulse-dot"></span> LIVE PIPELINE TELEMETRY
                </span>
                <span className="hero-tenant-tag">B2B SaaS Acquisition Desk</span>
                <span className="hero-currency-tag">PRICING IN PKR</span>
              </div>

              <div className="hero-quick-actions">
                <button 
                  className={`hero-action-pill ${activeTab === 'kanban' ? 'active' : ''}`}
                  onClick={() => setActiveTab('kanban')}
                >
                  <LayoutGrid size={13} />
                  <span>Kanban</span>
                </button>
                <button 
                  className={`hero-action-pill ${activeTab === 'table' ? 'active' : ''}`}
                  onClick={() => setActiveTab('table')}
                >
                  <TableIcon size={13} />
                  <span>Data Table</span>
                </button>
                <button 
                  className={`hero-action-pill ${activeTab === 'analytics' ? 'active' : ''}`}
                  onClick={() => setActiveTab('analytics')}
                >
                  <TrendingUp size={13} />
                  <span>Telemetry</span>
                </button>
              </div>
            </div>

            <div className="hero-body-content">
              <div className="hero-left-desc">
                <h1>Enterprise Sales Pipeline & Deal Governance</h1>
                <p>
                  Qualify inbound inquiries, log discovery call outcomes, and manage product demo walkthroughs. Deals marked as 
                  <strong> "Closed Won"</strong> automatically escalate to SaaS Super Admin for instant tenant company provisioning.
                </p>
              </div>

              <div className="hero-metric-mini-cards">
                <div className="mini-metric-box">
                  <span className="mini-label">Pipeline Value</span>
                  <span className="mini-val">PKR {pipelineMetrics.projectedMRR.toLocaleString()}</span>
                  <span className="mini-trend positive">Monthly MRR Potential</span>
                </div>
                <div className="mini-metric-box">
                  <span className="mini-label">Win Conversion</span>
                  <span className="mini-val">{pipelineMetrics.winRate}%</span>
                  <span className="mini-trend positive">Deal Close Rate</span>
                </div>
                <div className="mini-metric-box">
                  <span className="mini-label">Response SLA</span>
                  <span className="mini-val">&lt; 2 hrs</span>
                  <span className="mini-trend neutral">Lead Discovery SLA</span>
                </div>
              </div>
            </div>
          </div>

          {/* Feedback Alerts */}
          {successMsg && (
            <div className="sp-alert success">
              <CheckCircle2 size={18} />
              <span>{successMsg}</span>
              <button className="close-alert-btn" onClick={() => setSuccessMsg(null)}>×</button>
            </div>
          )}
          {error && (
            <div className="sp-alert error">
              <XCircle size={18} />
              <span>{error}</span>
              <button className="close-alert-btn" onClick={() => setError(null)}>×</button>
            </div>
          )}

          {/* 5 Executive Metric KPI Cards */}
          <div className="sa-stats-grid sales-kpi-grid">
            {kpiCards.map((card, idx) => (
              <div 
                key={idx} 
                className="sa-stat-card kpi-card-classy"
                onClick={card.onClick}
                title="Click to filter pipeline"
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

          {/* Interactive Controls Bar */}
          <div className="sales-controls-card">
            <div className="controls-left-group">
              <div className="controls-search-box">
                <Search size={15} />
                <input 
                  type="text" 
                  placeholder="Filter by company, lead name, phone, or email..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
                {searchQuery && (
                  <button className="clear-search-btn" onClick={() => setSearchQuery('')}>×</button>
                )}
              </div>

              {/* Stage Filter Pills */}
              <div className="stage-filter-pills-bar">
                <button 
                  className={`stage-pill ${selectedStage === 'all' && activeTab === 'kanban' ? 'active' : ''}`}
                  onClick={() => { setSelectedStage('all'); if (activeTab !== 'kanban' && activeTab !== 'table') setActiveTab('kanban'); }}
                >
                  <span>All Leads</span>
                  <span className="pill-badge">{leads.length}</span>
                </button>
                {STAGES.map(s => {
                  const count = leads.filter(l => l.status === s.id).length;
                  return (
                    <button 
                      key={s.id}
                      className={`stage-pill ${selectedStage === s.id ? 'active' : ''}`}
                      onClick={() => {
                        setSelectedStage(s.id);
                        if (activeTab === 'analytics') setActiveTab('kanban');
                      }}
                    >
                      <span className="stage-dot" style={{ background: s.color }}></span>
                      <span>{s.label.split(' ')[0]}</span>
                      <span className="pill-badge">{count}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="controls-right-group">
              {/* View Switcher Segmented Control */}
              <div className="segmented-view-picker">
                <button 
                  className={`seg-btn ${activeTab === 'kanban' ? 'active' : ''}`}
                  onClick={() => setActiveTab('kanban')}
                  title="Kanban Board View"
                >
                  <LayoutGrid size={14} />
                  <span>Kanban</span>
                </button>
                <button 
                  className={`seg-btn ${activeTab === 'table' ? 'active' : ''}`}
                  onClick={() => setActiveTab('table')}
                  title="Inquiries Data Table View"
                >
                  <TableIcon size={14} />
                  <span>Table</span>
                </button>
                <button 
                  className={`seg-btn ${activeTab === 'analytics' ? 'active' : ''}`}
                  onClick={() => setActiveTab('analytics')}
                  title="Conversion & Velocity Analytics"
                >
                  <TrendingUp size={14} />
                  <span>Analytics</span>
                </button>
              </div>
            </div>
          </div>

          {/* ===================================================================
              VIEW 1: MODERN GLASSMORPHIC KANBAN BOARD
              =================================================================== */}
          {(activeTab === 'kanban' || activeTab === 'demos' || activeTab === 'won') && (
            <div className="sales-kanban-board-layout">
              {STAGES.filter(stage => {
                if (activeTab === 'demos') return stage.id === 'demo_scheduled';
                if (activeTab === 'won') return stage.id === 'closed_won';
                if (selectedStage !== 'all') return stage.id === selectedStage;
                return true;
              }).map((stage) => {
                const stageLeads = filteredLeads.filter(l => (l.status || 'new') === stage.id);

                return (
                  <div key={stage.id} className="kanban-stage-column">
                    <div className="stage-column-header" style={{ borderTopColor: stage.color }}>
                      <div className="stage-header-title-row">
                        <div className="stage-badge-tag" style={{ background: stage.badgeBg, color: stage.color }}>
                          <i className={stage.icon}></i>
                          <span>{stage.label}</span>
                        </div>
                        <span className="stage-count-bubble">{stageLeads.length}</span>
                      </div>
                    </div>

                    <div className="stage-cards-container">
                      {stageLeads.map((lead) => {
                        const planKey = (lead.plan || 'growth').toLowerCase();
                        const planPrice = PLAN_PRICING_PKR[planKey] || 18000;

                        return (
                          <div key={lead._id} className="sales-lead-glass-card">
                            {/* Card Top: Company & Plan Tier */}
                            <div className="lead-card-header">
                              <div className="company-info-wrap">
                                <div className="company-avatar-bubble">
                                  {lead.company ? lead.company.substring(0, 2).toUpperCase() : 'CO'}
                                </div>
                                <div className="company-text-meta">
                                  <span className="lead-company-name">{lead.company}</span>
                                  <span className="lead-person-sub" style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                                    <UserAvatar name={lead.name} size="xs" />
                                    {lead.name}
                                  </span>
                                </div>
                              </div>
                              <span className={`saas-tier-badge ${planKey}`} title={`Monthly Fee: PKR ${planPrice.toLocaleString()}`}>
                                {planKey.toUpperCase()} • PKR {Math.round(planPrice / 1000)}k
                              </span>
                            </div>

                            {/* Contact Matrix */}
                            <div className="lead-card-contacts-list">
                              <div className="contact-item">
                                <Mail size={13} />
                                <span className="truncate-text">{lead.email}</span>
                              </div>
                              <div className="contact-item">
                                <Phone size={13} />
                                <span>{lead.phone || 'N/A'}</span>
                              </div>
                              <div className="contact-item">
                                <Briefcase size={13} />
                                <span>{lead.employeeCount || '51-200'} Headcount</span>
                              </div>
                            </div>

                            {/* Preferred Demo Slot */}
                            {lead.preferredDate && (
                              <div className="lead-demo-slot-pill">
                                <Calendar size={12} />
                                <span>{new Date(lead.preferredDate).toLocaleDateString()} at {lead.preferredTime || '11:00 AM'}</span>
                              </div>
                            )}

                            {/* Inbound Requirement Note */}
                            {lead.notes && (
                              <div className="lead-inbound-note-quote">
                                <FileText size={12} />
                                <span>"{lead.notes.substring(0, 75)}{lead.notes.length > 75 ? '...' : ''}"</span>
                              </div>
                            )}

                            {/* Closed Won Handover Celebratory Pill */}
                            {stage.id === 'closed_won' && (
                              <div className="closed-won-handover-pill">
                                <BadgeCheck size={14} />
                                <span>SaaS Super Admin Handover Queued</span>
                              </div>
                            )}

                            {/* Card Footer Actions */}
                            <div className="lead-card-footer-actions">
                              <button 
                                className="lead-action-btn manage-btn"
                                onClick={() => {
                                  setSelectedLead(lead);
                                  setNewStatus(lead.status || 'new');
                                  setLeadNotes(lead.internalNotes || '');
                                }}
                              >
                                <Eye size={13} />
                                <span>Manage Lead</span>
                              </button>

                              {stage.id !== 'closed_won' && (
                                <button 
                                  className="lead-action-btn deal-won-btn"
                                  title="Close deal and queue for Super Admin tenant registration"
                                  onClick={() => handleUpdateLeadStatus(lead._id, 'closed_won')}
                                >
                                  <CheckCircle2 size={13} />
                                  <span>Deal Won</span>
                                </button>
                              )}
                            </div>
                          </div>
                        );
                      })}

                      {stageLeads.length === 0 && (
                        <div className="empty-stage-state">
                          <i className="fas fa-box-open"></i>
                          <span>No leads in this stage</span>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* ===================================================================
              VIEW 2: ENTERPRISE DATA TABLE VIEW
              =================================================================== */}
          {activeTab === 'table' && (
            <div className="sa-card-panel sales-table-panel">
              <div className="panel-header-row">
                <span className="panel-header-title">
                  <i className="fas fa-table-list" style={{ color: '#4F46E5' }}></i>
                  Inbound Acquisition Inquiries Matrix ({filteredLeads.length} Records)
                </span>
                <span className="records-count-badge">
                  Filtered: {filteredLeads.length} / {leads.length} Total
                </span>
              </div>

              <div className="table-responsive-wrapper">
                <table className="sales-data-table">
                  <thead>
                    <tr>
                      <th>Company & Contact</th>
                      <th>Channels</th>
                      <th>Plan & Tier</th>
                      <th>Scale</th>
                      <th>Requested Slot</th>
                      <th>Pipeline Stage</th>
                      <th style={{ textAlign: 'right' }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredLeads.map((lead) => {
                      const stageObj = STAGES.find(s => s.id === (lead.status || 'new')) || STAGES[0];
                      const planKey = (lead.plan || 'growth').toLowerCase();
                      const price = PLAN_PRICING_PKR[planKey] || 18000;

                      return (
                        <tr key={lead._id}>
                          <td>
                            <div className="table-company-cell">
                              <div className="company-logo-avatar">
                                {lead.company ? lead.company.substring(0, 2).toUpperCase() : 'CO'}
                              </div>
                              <div>
                                <span className="company-title">{lead.company}</span>
                                <span className="contact-person" style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                                  <UserAvatar name={lead.name} size="xs" />
                                  {lead.name}
                                </span>
                              </div>
                            </div>
                          </td>
                          <td>
                            <div className="table-channels-cell">
                              <span><Mail size={12} /> {lead.email}</span>
                              <span><Phone size={12} /> {lead.phone || 'N/A'}</span>
                            </div>
                          </td>
                          <td>
                            <span className={`saas-tier-badge ${planKey}`}>
                              {planKey.toUpperCase()} • PKR {Math.round(price / 1000)}k
                            </span>
                          </td>
                          <td>
                            <span className="scale-pill">{lead.employeeCount || '51-200'} Seats</span>
                          </td>
                          <td>
                            <span className="slot-badge">
                              {lead.preferredDate ? new Date(lead.preferredDate).toLocaleDateString() : 'Immediate'} ({lead.preferredTime || '11:00 AM'})
                            </span>
                          </td>
                          <td>
                            <span className="stage-status-badge" style={{ background: stageObj.badgeBg, color: stageObj.color }}>
                              <i className={stageObj.icon}></i> {stageObj.label.split(' ')[0]}
                            </span>
                          </td>
                          <td style={{ textAlign: 'right' }}>
                            <div className="table-action-buttons">
                              <button 
                                className="table-btn-manage"
                                onClick={() => {
                                  setSelectedLead(lead);
                                  setNewStatus(lead.status || 'new');
                                  setLeadNotes(lead.internalNotes || '');
                                }}
                              >
                                <Eye size={13} />
                                <span>Manage</span>
                              </button>
                              {lead.status !== 'closed_won' && (
                                <button 
                                  className="table-btn-won"
                                  onClick={() => handleUpdateLeadStatus(lead._id, 'closed_won')}
                                  title="Mark as Won"
                                >
                                  <CheckCircle2 size={13} />
                                  <span>Won</span>
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })}

                    {filteredLeads.length === 0 && (
                      <tr>
                        <td colSpan={7} className="table-empty-row">
                          <i className="fas fa-inbox"></i>
                          <p>No leads match your current search and filter criteria.</p>
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* ===================================================================
              VIEW 3: CONVERSION & FUNNEL VELOCITY TELEMETRY
              =================================================================== */}
          {activeTab === 'analytics' && (
            <div className="sales-telemetry-container">
              
              {/* Funnel Velocity Breakdown */}
              <div className="sa-card-panel">
                <div className="panel-header-row">
                  <span className="panel-header-title">
                    <i className="fas fa-filter" style={{ color: '#4F46E5' }}></i>
                    Pipeline Funnel Conversion Velocity
                  </span>
                  <span className="actionable-badge">
                    {pipelineMetrics.winRate}% Cumulative Conversion
                  </span>
                </div>

                <div className="funnel-velocity-list">
                  {STAGES.map((stage) => {
                    const count = leads.filter(l => l.status === stage.id).length;
                    const total = Math.max(leads.length, 1);
                    const pct = Math.round((count / total) * 100);

                    return (
                      <div key={stage.id} className="funnel-row-item">
                        <div className="funnel-stage-name">
                          <span className="funnel-dot" style={{ background: stage.color }}></span>
                          <span className="funnel-text">{stage.label}</span>
                        </div>
                        <div className="funnel-progress-wrap">
                          <div className="funnel-progress-bar">
                            <div 
                              className="funnel-progress-fill" 
                              style={{ width: `${pct}%`, background: stage.color }}
                            ></div>
                          </div>
                        </div>
                        <div className="funnel-stats-right">
                          <span className="funnel-count-text">{count} Deals</span>
                          <span className="funnel-pct-pill" style={{ background: stage.badgeBg, color: stage.color }}>
                            {pct}% Volume
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Pricing & Tier Breakdown */}
              <div className="sa-bottom-split-grid" style={{ marginTop: '24px' }}>
                <div className="sa-card-panel">
                  <div className="panel-header-row">
                    <span className="panel-header-title">
                      <i className="fas fa-coins" style={{ color: '#059669' }}></i>
                      Revenue Distribution by Subscription Tier (PKR)
                    </span>
                  </div>

                  <div className="tier-breakdown-cards">
                    <div className="tier-card starter">
                      <div className="tier-top">
                        <span className="tier-title">STARTER TIER</span>
                        <span className="tier-price">PKR 8,000 / mo</span>
                      </div>
                      <span className="tier-capacity">Up to 50 Employee Seats</span>
                      <div className="tier-bottom">
                        <span>{pipelineMetrics.planCounts.starter} Inquiries</span>
                        <strong>PKR {(pipelineMetrics.planCounts.starter * 8000).toLocaleString()}</strong>
                      </div>
                    </div>

                    <div className="tier-card growth popular">
                      <div className="popular-badge">MOST POPULAR</div>
                      <div className="tier-top">
                        <span className="tier-title">GROWTH TIER</span>
                        <span className="tier-price">PKR 18,000 / mo</span>
                      </div>
                      <span className="tier-capacity">Up to 200 Employee Seats</span>
                      <div className="tier-bottom">
                        <span>{pipelineMetrics.planCounts.growth} Inquiries</span>
                        <strong>PKR {(pipelineMetrics.planCounts.growth * 18000).toLocaleString()}</strong>
                      </div>
                    </div>

                    <div className="tier-card enterprise">
                      <div className="tier-top">
                        <span className="tier-title">ENTERPRISE TIER</span>
                        <span className="tier-price">PKR 35,000 / mo</span>
                      </div>
                      <span className="tier-capacity">Unlimited Seats & AI Biometrics</span>
                      <div className="tier-bottom">
                        <span>{pipelineMetrics.planCounts.enterprise} Inquiries</span>
                        <strong>PKR {(pipelineMetrics.planCounts.enterprise * 35000).toLocaleString()}</strong>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Handover & Governance SLA */}
                <div className="sa-card-panel">
                  <div className="panel-header-row">
                    <span className="panel-header-title">
                      <i className="fas fa-shield-halved" style={{ color: '#4F46E5' }}></i>
                      SaaS Closed-Won Handover Protocol
                    </span>
                  </div>

                  <div className="sla-guidelines-box">
                    <div className="sla-item">
                      <div className="sla-icon blue">1</div>
                      <div className="sla-desc">
                        <strong>Lead Qualification & Demo</strong>
                        <p>Sales rep qualifies company requirements, conducts live Zoom walkthrough, and agrees on subscription tier.</p>
                      </div>
                    </div>

                    <div className="sla-item">
                      <div className="sla-icon amber">2</div>
                      <div className="sla-desc">
                        <strong>Mark Deal as "Closed Won"</strong>
                        <p>One-click Deal Won action moves lead to final stage and writes audit logs.</p>
                      </div>
                    </div>

                    <div className="sla-item">
                      <div className="sla-icon green">3</div>
                      <div className="sla-desc">
                        <strong>SaaS Super Admin Company Provisioning</strong>
                        <p>SaaS Super Admin views deal in Tenant Management, registers company, provisions departments & branches, and issues Company Super Admin credentials.</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

            </div>
          )}

        </div>
      </main>

      {/* ===================================================================
          3. LEAD DETAILS & STAGE TRANSITION MODAL
          =================================================================== */}
      {selectedLead && (
        <div className="sp-modal-overlay">
          <div className="sp-modal-card">
            <div className="sp-modal-header">
              <div className="modal-title-group">
                <div className="modal-company-avatar">
                  {selectedLead.company ? selectedLead.company.substring(0, 2).toUpperCase() : 'CO'}
                </div>
                <div>
                  <h3>Manage Lead: {selectedLead.company}</h3>
                  <p>Contact: <strong>{selectedLead.name}</strong> • {selectedLead.email}</p>
                </div>
              </div>
              <button className="sp-modal-close" onClick={() => setSelectedLead(null)}>×</button>
            </div>

            <div className="sp-modal-body">
              <div className="lead-meta-grid">
                <div className="meta-box">
                  <label>Official Phone Number</label>
                  <span>{selectedLead.phone || 'N/A'}</span>
                </div>
                <div className="meta-box">
                  <label>Estimated Company Size</label>
                  <span>{selectedLead.employeeCount || '51-200'} Employees</span>
                </div>
                <div className="meta-box">
                  <label>Preferred Demo Date</label>
                  <span>{selectedLead.preferredDate ? new Date(selectedLead.preferredDate).toLocaleDateString() : 'Open / Flexible'}</span>
                </div>
                <div className="meta-box">
                  <label>Requested Demo Slot</label>
                  <span>{selectedLead.preferredTime || '11:00 AM PKT'}</span>
                </div>
              </div>

              {selectedLead.notes && (
                <div className="lead-inbound-quote-box">
                  <label><FileText size={13} /> Client's Inbound Note / Requirements:</label>
                  <p>"{selectedLead.notes}"</p>
                </div>
              )}

              <div className="form-group" style={{ marginTop: '16px' }}>
                <label>Sales Pipeline Stage *</label>
                <select 
                  className="modal-select-field"
                  value={newStatus}
                  onChange={(e) => setNewStatus(e.target.value)}
                >
                  <option value="new">New Inquiry (Uncontacted)</option>
                  <option value="contacted">Contacted (Initial Discovery Call Complete)</option>
                  <option value="demo_scheduled">Demo Scheduled (Zoom / Meet Walkthrough Booked)</option>
                  <option value="closed_won">Closed Won (Deal Done ➔ Super Admin Provisioning)</option>
                  <option value="closed_lost">Closed Lost (Not Interested / Out of Scope)</option>
                </select>
              </div>

              <div className="form-group">
                <label>Internal Sales Call & Scoping Notes</label>
                <textarea 
                  className="modal-textarea-field"
                  rows={4}
                  placeholder="Record summary of client conversation, budget, agreed modules, timeline..."
                  value={leadNotes}
                  onChange={(e) => setLeadNotes(e.target.value)}
                ></textarea>
              </div>
            </div>

            <div className="sp-modal-footer">
              <button className="btn-modal-cancel" onClick={() => setSelectedLead(null)}>
                Cancel
              </button>
              <button 
                className="btn-modal-save" 
                disabled={updating}
                onClick={() => handleUpdateLeadStatus(selectedLead._id, newStatus, leadNotes)}
              >
                <CheckCircle2 size={16} />
                <span>{updating ? 'Saving Pipeline...' : 'Save Pipeline Progress'}</span>
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};

export default SalesPortalDashboard;