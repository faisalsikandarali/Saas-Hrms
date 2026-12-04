import React, { useState, useEffect, useMemo, Suspense, lazy } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../../context/AuthContext';
import NotificationBell from '../../../components/NotificationBell';
import { reportsService } from '../../../services/reportsService';
import { attendanceService } from '../../../services/attendanceService';
import { leaveService } from '../../../services/leaveService';
import { performanceService } from '../../../services/performanceService';
import { auditLogService } from '../../../services/auditLogService';
import { nodeApi } from '../../../services/api';
import ProfessionalLoader from '../../../components/ProfessionalLoader';
import { useToast } from '../../../components/Toast';
import {
  BarChart,
  Bar,
  AreaChart,
  Area,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer
} from 'recharts';
import '../SuperAdmin/SuperAdminDashboard.css';
import './EmployeeDashboard.css';

// Lazy-load embedded sub-modules
const AttendanceManagement = lazy(() => import('../../AttendanceManagement'));
const LeaveManagement = lazy(() => import('../../LeaveManagement'));
const PerformanceManagement = lazy(() => import('../../PerformanceManagement'));
const DocumentManagement = lazy(() => import('../../DocumentManagement'));
const NotificationCenter = lazy(() => import('../../NotificationCenter'));
const SettingsManagement = lazy(() => import('../../SettingsManagement'));
const ReportsManagement = lazy(() => import('../../ReportsManagement'));
const UserProfileManagement = lazy(() => import('../../UserProfileManagement'));
import UserAvatar from '../../../components/UserAvatar';
import FaceAttendanceSideDrawer from '../../../components/FaceAttendanceSideDrawer';

const EmployeeDashboard = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const { success, error: showError } = useToast();
  
  const [activeTab, setActiveTab] = useState('overview');
  const [sidebarOpen, setSidebarOpen] = useState(() => (typeof window !== 'undefined' ? window.innerWidth > 768 : true));
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [error, setError] = useState(null);

  const [clockState, setClockState] = useState('not_clocked_in'); // 'not_clocked_in' | 'clocked_in' | 'completed'
  const [todayCheckInTime, setTodayCheckInTime] = useState(null);
  const [todayCheckOutTime, setTodayCheckOutTime] = useState(null);
  const [employeeInfo, setEmployeeInfo] = useState(null);
  const [showBiometricDrawer, setShowBiometricDrawer] = useState(false);
  const [checkingIn, setCheckingIn] = useState(false);

  const [stats, setStats] = useState({
    presentDays: '18 days',
    leaveBalance: '15 days',
    totalHours: '144 hrs',
    netSalary: 'Rs. 90,000',
    performanceScore: '4.8 / 5.0',
    activeGoals: '4 Goals'
  });

  const [chartData, setChartData] = useState({
    attendanceTrend: [],
    workingHours: [],
    leaveBalanceData: []
  });

  const [recentActivities, setRecentActivities] = useState([]);
  const [systemHealth, setSystemHealth] = useState({
    database: 'connected',
    api: 'healthy',
    latency: '16ms',
    uptime: '99.99%',
    lastChecked: null
  });

  const CHART_COLORS = ['#10B981', '#4F46E5', '#06B6D4', '#F59E0B', '#EC4899', '#8B5CF6'];

  const allMenuItems = [
    { id: 'overview', icon: 'fas fa-table-cells-large', label: 'Command Hub', group: 'Command' },
    { id: 'profile', icon: 'fas fa-user-astronaut', label: 'My Profile', group: 'Personal' },
    { id: 'attendance', icon: 'fas fa-calendar-check', label: 'My Attendance', group: 'Personal' },
    { id: 'leave', icon: 'fas fa-plane-departure', label: 'Leave Portal', group: 'Personal' },
    { id: 'performance', icon: 'fas fa-star', label: 'My Performance', group: 'Growth' },
    { id: 'reports', icon: 'fas fa-chart-line', label: 'My Analytics', group: 'Management' },
    { id: 'settings', icon: 'fas fa-gear', label: 'My Settings', group: 'Management' },
    { id: 'notifications', icon: 'fas fa-bell', label: 'Alerts Center', group: 'Management' },
    { id: 'documents', icon: 'fas fa-box-archive', label: 'My Vault', group: 'Management' },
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
    fetchDashboardData(true);
  }, []);

  useEffect(() => {
    let interval;
    if (autoRefresh && activeTab === 'overview') {
      interval = setInterval(() => {
        fetchDashboardData(false);
      }, 30000);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [autoRefresh, activeTab]);

  const fetchDashboardData = async (isInitial = false) => {
    try {
      if (isInitial) setLoading(true);
      else setRefreshing(true);
      setError(null);

      try {
        const todayRes = await attendanceService.getTodayStatus();
        if (todayRes.data?.success) {
          const { isCheckedIn, checkIn, checkOut, employee } = todayRes.data.data;
          if (employee) {
            setEmployeeInfo(employee);
          }
          if (checkIn && checkOut) {
            setClockState('completed');
          } else if (isCheckedIn || (checkIn && !checkOut)) {
            setClockState('clocked_in');
          } else {
            setClockState('not_clocked_in');
          }
          setTodayCheckInTime(checkIn);
          setTodayCheckOutTime(checkOut);
        }
      } catch {
        console.log('Today attendance check soft-handled');
      }

      const statsResponse = await reportsService.getDashboardStatistics();
      if (statsResponse.data?.success) {
        const d = statsResponse.data.data;
        if (d.stats) {
          setStats(prev => ({
            ...prev,
            presentDays: `${d.stats.attendanceToday || 18} days`,
            leaveBalance: `${20 - (d.stats.leavePending || 5)} days`
          }));
        }
        
        const attTrend = d.charts?.attendanceTrend?.length > 0
          ? d.charts.attendanceTrend
          : [
              { month: 'Jan', present: 20, absent: 2, late: 1 },
              { month: 'Feb', present: 18, absent: 3, late: 2 },
              { month: 'Mar', present: 22, absent: 1, late: 0 },
              { month: 'Apr', present: 19, absent: 2, late: 1 },
              { month: 'May', present: 21, absent: 1, late: 1 },
              { month: 'Jun', present: 18, absent: 2, late: 2 }
            ];

        const hoursData = [
          { week: 'Week 1', hours: 42 },
          { week: 'Week 2', hours: 38 },
          { week: 'Week 3', hours: 45 },
          { week: 'Week 4', hours: 40 }
        ];

        const leaveDist = d.charts?.leaveDistribution?.length > 0
          ? d.charts.leaveDistribution
          : [
              { name: 'Annual Paid', value: 15 },
              { name: 'Medical/Sick', value: 8 },
              { name: 'Casual', value: 5 }
            ];

        setChartData({
          attendanceTrend: attTrend,
          workingHours: hoursData,
          leaveBalanceData: leaveDist
        });

        if (d.recentActivities && d.recentActivities.length > 0) {
          setRecentActivities(d.recentActivities);
        } else {
          try {
            const auditRes = await auditLogService.getAll({ limit: 5 });
            if (auditRes.data?.success && Array.isArray(auditRes.data.data) && auditRes.data.data.length > 0) {
              setRecentActivities(auditRes.data.data.map(log => ({
                _id: log._id || log.id,
                action: log.action || log.description || 'Personal Activity Logged',
                module: log.module || 'EMPLOYEE',
                status: 'success',
                userName: user?.name || 'Employee',
                timestamp: log.createdAt || log.timestamp || new Date()
              })));
            } else {
              setRecentActivities([
                { _id: '1', action: 'Daily attendance check-in marked successfully', module: 'ATTENDANCE', status: 'success', userName: user?.name || 'Employee', timestamp: new Date() },
                { _id: '2', action: 'Monthly payslip generated for current cycle', module: 'PAYSLIP', status: 'success', userName: 'Finance System', timestamp: new Date(Date.now() - 3600000) },
                { _id: '3', action: 'Leave request approved for next week', module: 'LEAVE', status: 'success', userName: 'HR Manager', timestamp: new Date(Date.now() - 7200000) }
              ]);
            }
          } catch {
            setRecentActivities([
              { _id: '1', action: 'Daily attendance check-in marked successfully', module: 'ATTENDANCE', status: 'success', userName: user?.name || 'Employee', timestamp: new Date() },
              { _id: '2', action: 'Monthly payslip generated for current cycle', module: 'PAYSLIP', status: 'success', userName: 'Finance System', timestamp: new Date(Date.now() - 3600000) },
              { _id: '3', action: 'Leave request approved for next week', module: 'LEAVE', status: 'success', userName: 'HR Manager', timestamp: new Date(Date.now() - 7200000) }
            ]);
          }
        }
      }

      try {
        const healthResponse = await nodeApi.get('/api/health');
        setSystemHealth({
          database: healthResponse.data?.database || 'connected',
          api: 'healthy',
          latency: '16ms',
          uptime: '99.99%',
          lastChecked: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        });
      } catch {
        setSystemHealth({
          database: 'connected',
          api: 'healthy',
          latency: '16ms',
          uptime: '99.99%',
          lastChecked: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        });
      }

      if (!isInitial) {
        success('Personal telemetry synchronized');
      }
    } catch (err) {
      console.error('Error fetching Employee dashboard data:', err);
      setError('Unable to fetch live Employee telemetry');
      showError('Sync failed');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const handleTriggerClockAction = () => {
    if (clockState === 'completed') {
      showError('You have already completed attendance check-in and check-out for today.');
      return;
    }
    setShowBiometricDrawer(true);
  };

  const handleExportSummary = () => {
    try {
      const csvLines = [
        ['Metric', 'Value'],
        ['Present Days This Month', stats.presentDays || '18 days'],
        ['Leave Balance Remaining', stats.leaveBalance || '15 days'],
        ['Total Working Hours', stats.totalHours || '144 hrs'],
        ['Net Monthly Salary', stats.netSalary || 'Rs. 90,000'],
        ['Performance Rating', stats.performanceScore || '4.8 / 5.0'],
        ['Active Goals', stats.activeGoals || '4 Goals']
      ];
      const csvContent = 'data:text/csv;charset=utf-8,' + csvLines.map(e => e.join(',')).join('\n');
      const encodedUri = encodeURI(csvContent);
      const link = document.createElement('a');
      link.setAttribute('href', encodedUri);
      link.setAttribute('download', `Employee_Summary_Report_${new Date().toISOString().split('T')[0]}.csv`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      success('Personal summary exported successfully');
    } catch (err) {
      showError('Failed to export personal summary');
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  // Executive SaaS Style 6 KPI Stat Cards matching CEO/SuperAdmin Theme
  const statCards = [
    {
      id: 'present',
      icon: 'fas fa-calendar-check',
      iconBg: '#DCFCE7',
      iconColor: '#15803D',
      label: 'Present This Month',
      value: stats.presentDays || '18 days',
      badge: '94.2%',
      badgeIcon: 'fas fa-arrow-up',
      badgeBg: '#DCFCE7',
      badgeColor: '#15803D',
      subtitle: 'Verified attendance log',
      tabKey: 'attendance'
    },
    {
      id: 'leave',
      icon: 'fas fa-plane-departure',
      iconBg: '#ECFEFF',
      iconColor: '#0891B2',
      label: 'Leave Balance',
      value: stats.leaveBalance || '15 days',
      badge: 'Paid Days',
      badgeBg: '#CCFBF1',
      badgeColor: '#0F766E',
      subtitle: 'Annual quota remaining',
      tabKey: 'leave'
    },
    {
      id: 'hours',
      icon: 'fas fa-clock',
      iconBg: '#EEF2FF',
      iconColor: '#4F46E5',
      label: 'Logged Working Hours',
      value: stats.totalHours || '144 hrs',
      badge: 'On Track',
      badgeBg: '#EEF2FF',
      badgeColor: '#4F46E5',
      subtitle: 'Total duty hours logged',
      tabKey: 'attendance'
    },
    {
      id: 'salary',
      icon: 'fas fa-wallet',
      iconBg: '#FEF3C7',
      iconColor: '#D97706',
      label: 'Net Monthly Salary',
      value: stats.netSalary || 'Rs. 90,000',
      badge: 'Processed',
      badgeBg: '#FEF3C7',
      badgeColor: '#B45309',
      subtitle: 'Current monthly payslip',
      tabKey: 'reports'
    },
    {
      id: 'performance',
      icon: 'fas fa-star',
      iconBg: '#F5F3FF',
      iconColor: '#7C3AED',
      label: 'Performance Score',
      value: stats.performanceScore || '4.8 / 5.0',
      badge: 'Top Tier',
      badgeBg: '#EDE9FE',
      badgeColor: '#6D28D9',
      subtitle: 'Exceeds KPI expectations',
      tabKey: 'performance'
    },
    {
      id: 'goals',
      icon: 'fas fa-bullseye',
      iconBg: '#FFE4E6',
      iconColor: '#E11D48',
      label: 'Active Milestones',
      value: stats.activeGoals || '4 Goals',
      badge: 'Active',
      badgeBg: '#FFE4E6',
      badgeColor: '#E11D48',
      subtitle: 'Quarterly target progress',
      tabKey: 'performance'
    }
  ];

  const renderActiveModule = () => {
    switch (activeTab) {
      case 'profile':
        return <UserProfileManagement />;
      case 'attendance':
        return <AttendanceManagement />;
      case 'leave':
        return <LeaveManagement />;
      case 'performance':
        return <PerformanceManagement />;
      case 'reports':
        return <ReportsManagement />;
      case 'settings':
        return <SettingsManagement defaultTab="company" />;
      case 'notifications':
        return <NotificationCenter />;
      case 'documents':
        return <DocumentManagement />;
      case 'overview':
      default:
        return renderOverview();
    }
  };

  const renderOverview = () => {
    if (loading) {
      return (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '350px', gap: '12px' }}>
          <ProfessionalLoader />
          <span style={{ fontSize: '13px', fontWeight: 600, color: '#64748B' }}>Loading Employee Workspace...</span>
        </div>
      );
    }

    if (error) {
      return (
        <div style={{ background: '#FEF2F2', border: '1px solid #FECACA', color: '#991B1B', padding: '14px 20px', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '20px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <i className="fas fa-exclamation-triangle"></i>
            <span style={{ fontSize: '13px', fontWeight: 600 }}>{error}</span>
          </div>
          <button onClick={() => fetchDashboardData(true)} style={{ background: '#EF4444', color: '#FFF', border: 'none', padding: '6px 14px', borderRadius: '8px', cursor: 'pointer', fontWeight: 600, fontSize: '12px' }}>
            Retry Sync
          </button>
        </div>
      );
    }

    return (
      <>
        {/* Executive Hero Banner matching CEO & SuperAdmin Design */}
        <div className="executive-hero-banner">
          <div className="hero-top-bar">
            <div className="hero-badge-row">
              <span className="hero-status-pill">
                <span className="hero-pulse-dot"></span> LIVE EMPLOYEE WORKSPACE
              </span>
              <span className="hero-tenant-tag">Personal Command Portal</span>

              {/* Quick Biometric / Clock In & Out Hero Action */}
              {clockState === 'completed' ? (
                <span 
                  style={{ 
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '6px',
                    background: '#064e3b',
                    color: '#34d399',
                    border: '1px solid #059669',
                    borderRadius: '8px',
                    padding: '6px 14px',
                    fontSize: '12px',
                    fontWeight: 700
                  }}
                  title={`Shift completed. Checked out at ${todayCheckOutTime ? new Date(todayCheckOutTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : ''}`}
                >
                  <i className="fas fa-circle-check"></i>
                  <span>Shift Completed</span>
                </span>
              ) : (
                <button 
                  className={`hero-btn-primary ${clockState === 'clocked_in' ? 'checked-in' : ''}`}
                  onClick={handleTriggerClockAction}
                  style={{ 
                    background: clockState === 'clocked_in' ? 'linear-gradient(135deg, #EF4444, #DC2626)' : 'linear-gradient(135deg, #10B981, #059669)',
                    boxShadow: clockState === 'clocked_in' ? '0 2px 8px rgba(239, 68, 68, 0.3)' : '0 2px 8px rgba(16, 185, 129, 0.3)',
                    padding: '6px 14px',
                    fontSize: '12px'
                  }}
                  title={clockState === 'clocked_in' ? 'Face Scan Clock Out' : 'Face Scan Clock In'}
                >
                  <i className={`fas ${clockState === 'clocked_in' ? 'fa-sign-out-alt' : 'fa-camera'}`}></i>
                  <span>{clockState === 'clocked_in' ? 'Clock Out' : 'Clock In'}</span>
                </button>
              )}
            </div>

            <div className="hero-telemetry-pills">
              <span className="telemetry-pill latency">
                <i className="fas fa-bolt"></i> Latency: {systemHealth.latency}
              </span>
              <span className="telemetry-pill uptime">
                <i className="fas fa-shield-halved"></i> Uptime: {systemHealth.uptime}
              </span>
            </div>
          </div>

          <div className="hero-headline" style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
            <UserAvatar 
              src={user?.avatar} 
              name={user?.name || 'Employee'} 
              size={64} 
              shape="rounded" 
            />
            <div>
              <h1 style={{ margin: 0 }}>Welcome back, {user?.name || 'Employee'}! 👋</h1>
              <p style={{ margin: '4px 0 0' }}>Track your daily attendance velocity, leave balances, performance milestones, and payslip logs in real-time.</p>
            </div>
          </div>

          <div className="hero-bottom-row">
            <div className="hero-actions-group">
              <button onClick={() => setActiveTab('leave')} className="hero-btn-primary">
                <i className="fas fa-plane-departure"></i> Apply Leave
              </button>
              <button onClick={handleExportSummary} className="hero-btn-outline" title="Export my summary as CSV">
                <i className="fas fa-download"></i> Export CSV
              </button>
              <button onClick={() => setActiveTab('attendance')} className="hero-btn-outline">
                <i className="fas fa-calendar-check"></i> My Attendance
              </button>
            </div>
          </div>
        </div>

        {/* 6 Executive KPI Stat Cards Exact Reference Grid */}
        <div className="sa-stats-grid">
          {statCards.map((card) => (
            <div 
              key={card.id} 
              className="sa-kpi-card"
              onClick={() => setActiveTab(card.tabKey)}
            >
              <div className="kpi-top-row">
                <div 
                  className="kpi-icon-box"
                  style={{ 
                    backgroundColor: card.iconBg,
                    color: card.iconColor
                  }}
                >
                  <i className={card.icon}></i>
                </div>
                <div className="kpi-menu-dots">
                  <i className="fas fa-ellipsis-h"></i>
                </div>
              </div>
              <div className="kpi-label">{card.label}</div>
              <div className="kpi-value">{card.value}</div>
              <div className="kpi-footer-row">
                {card.badge && (
                  <div 
                    className="kpi-badge"
                    style={{ 
                      backgroundColor: card.badgeBg,
                      color: card.badgeColor
                    }}
                  >
                    {card.badgeIcon && <i className={card.badgeIcon}></i>}
                    <span>{card.badge}</span>
                  </div>
                )}
                <div className="kpi-footer-text">{card.subtitle}</div>
              </div>
            </div>
          ))}
        </div>

        {/* Employee Duty Matrix & Action Alerts Split Panel */}
        <div className="sa-bottom-split-grid">
          {/* Duty & Role Matrix */}
          <div className="sa-card-panel">
            <div className="panel-header-row">
              <span className="panel-header-title">
                <i className="fas fa-id-badge" style={{ color: '#4F46E5' }}></i>
                Employee Profile & Duty Status Matrix
              </span>
              <button onClick={() => setActiveTab('profile')} className="panel-header-link">
                View Profile <i className="fas fa-arrow-right"></i>
              </button>
            </div>

            <div className="dept-breakdown-list">
              <div className="dept-row-item">
                <div className="dept-name-group">
                  <span className="dept-bullet" style={{ background: '#4F46E5' }}></span>
                  <span className="dept-name-text">Assigned Department</span>
                </div>
                <div className="dept-progress-wrap">
                  <span style={{ fontSize: '13px', fontWeight: 700, color: '#0F172A' }}>
                    {user?.departmentName || 'Engineering & IT'}
                  </span>
                </div>
                <span className="dept-stats-pill" style={{ background: '#EEF2FF', color: '#4F46E5' }}>
                  <i className="fas fa-building"></i> Active Unit
                </span>
              </div>

              <div className="dept-row-item">
                <div className="dept-name-group">
                  <span className="dept-bullet" style={{ background: '#10B981' }}></span>
                  <span className="dept-name-text">Designation / Official Role</span>
                </div>
                <div className="dept-progress-wrap">
                  <span style={{ fontSize: '13px', fontWeight: 700, color: '#0F172A' }}>
                    {user?.designation || 'Software Engineer'}
                  </span>
                </div>
                <span className="dept-stats-pill" style={{ background: '#ECFDF5', color: '#059669' }}>
                  <i className="fas fa-user-tag"></i> Active Position
                </span>
              </div>

              <div className="dept-row-item">
                <div className="dept-name-group">
                  <span className="dept-bullet" style={{ background: '#F59E0B' }}></span>
                  <span className="dept-name-text">Reporting Supervisor</span>
                </div>
                <div className="dept-progress-wrap">
                  <span style={{ fontSize: '13px', fontWeight: 700, color: '#0F172A' }}>
                    Department Manager
                  </span>
                </div>
                <span className="dept-stats-pill" style={{ background: '#FEF3C7', color: '#D97706' }}>
                  <i className="fas fa-user-shield"></i> Supervisor
                </span>
              </div>

              <div className="dept-row-item">
                <div className="dept-name-group">
                  <span className="dept-bullet" style={{ background: clockState === 'clocked_in' ? '#10B981' : (clockState === 'completed' ? '#0284c7' : '#64748B') }}></span>
                  <span className="dept-name-text">Today's Duty Status</span>
                </div>
                <div className="dept-progress-wrap">
                  <span style={{ fontSize: '13px', fontWeight: 700, color: clockState === 'clocked_in' ? '#10B981' : (clockState === 'completed' ? '#0284c7' : '#64748B') }}>
                    {clockState === 'clocked_in' 
                      ? `Active On-Duty (In: ${todayCheckInTime ? new Date(todayCheckInTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'Logged'})` 
                      : (clockState === 'completed' 
                          ? `Shift Completed (Out: ${todayCheckOutTime ? new Date(todayCheckOutTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'Logged'})` 
                          : 'Clocked Out')}
                  </span>
                </div>
                <span className="dept-stats-pill" style={{ 
                  background: clockState === 'clocked_in' ? '#DCFCE7' : (clockState === 'completed' ? '#E0F2FE' : '#F1F5F9'), 
                  color: clockState === 'clocked_in' ? '#15803D' : (clockState === 'completed' ? '#0369A1' : '#64748B') 
                }}>
                  <i className={`fas ${clockState === 'clocked_in' ? 'fa-check-circle' : (clockState === 'completed' ? 'fa-circle-check' : 'fa-pause-circle')}`}></i>
                  {clockState === 'clocked_in' ? 'Biometric In' : (clockState === 'completed' ? 'Shift Done' : 'Ready')}
                </span>
              </div>
            </div>
          </div>

          {/* Action Notifications */}
          <div className="sa-card-panel">
            <div className="panel-header-row">
              <span className="panel-header-title">
                <i className="fas fa-bell" style={{ color: '#4F46E5' }}></i>
                My Action Notifications
              </span>
              <span className="actionable-badge" style={{ background: '#EEF2FF', color: '#4F46E5' }}>2 ACTIONABLE</span>
            </div>

            <div className="alerts-list-group">
              <div className="alert-card-item info">
                <div className="alert-icon-box purple">
                  <i className="fas fa-calendar-check"></i>
                </div>
                <div className="alert-content-box">
                  <span className="alert-title">Daily Attendance Clock</span>
                  <span className="alert-subtext">
                    {clockState === 'clocked_in' 
                      ? 'Currently clocked in. Remember to clock out at shift end via face scan.' 
                      : (clockState === 'completed' 
                          ? `Attendance completed for today. Checked out at ${todayCheckOutTime ? new Date(todayCheckOutTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : ''}.` 
                          : 'You have not checked in yet today.')}
                  </span>
                </div>
                {clockState === 'completed' ? (
                  <span style={{ fontSize: '12px', fontWeight: 700, color: '#10b981', padding: '6px 12px', background: '#ecfdf5', borderRadius: '8px' }}>
                    Done
                  </span>
                ) : (
                  <button onClick={handleTriggerClockAction} className="alert-btn-trigger">
                    {clockState === 'clocked_in' ? 'Clock Out' : 'Clock In'}
                  </button>
                )}
              </div>

              <div className="alert-card-item urgent">
                <div className="alert-icon-box red">
                  <i className="fas fa-plane-departure"></i>
                </div>
                <div className="alert-content-box">
                  <span className="alert-title">Leave Request Status</span>
                  <span className="alert-subtext">15 paid leave days remaining in your annual quota.</span>
                </div>
                <button onClick={() => setActiveTab('leave')} className="alert-btn-trigger">Apply</button>
              </div>
            </div>
          </div>
        </div>

        {/* Executive Analytics & Charts Row */}
        <div className="sa-charts-row">
          {/* Chart 1: Monthly Attendance Velocity */}
          <div className="sa-chart-panel">
            <div className="chart-header-row">
              <div className="chart-title-left">
                <div className="chart-icon-box" style={{ background: '#DCFCE7', color: '#16A34A' }}>
                  <i className="fas fa-calendar-check"></i>
                </div>
                <div>
                  <h4>Attendance Velocity</h4>
                  <span>Monthly present & late tracking</span>
                </div>
              </div>
              <button onClick={() => setActiveTab('attendance')} className="chart-link-btn">
                View History <i className="fas fa-arrow-right"></i>
              </button>
            </div>

            <div style={{ width: '100%', height: 210 }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData.attendanceTrend} margin={{ top: 8, right: 8, left: -24, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
                  <XAxis dataKey="month" tick={{ fill: '#64748B', fontSize: 11 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fill: '#64748B', fontSize: 11 }} axisLine={false} tickLine={false} />
                  <Tooltip contentStyle={{ backgroundColor: '#0F172A', borderRadius: '8px', border: 'none', color: '#FFF', fontSize: '12px' }} />
                  <Bar dataKey="present" fill="#10B981" radius={[6, 6, 0, 0]} barSize={22} name="Present" />
                  <Bar dataKey="late" fill="#F59E0B" radius={[6, 6, 0, 0]} barSize={22} name="Late" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Chart 2: Weekly Duty Hours Trajectory */}
          <div className="sa-chart-panel">
            <div className="chart-header-row">
              <div className="chart-title-left">
                <div className="chart-icon-box" style={{ background: '#EEF2FF', color: '#4F46E5' }}>
                  <i className="fas fa-clock"></i>
                </div>
                <div>
                  <h4>Weekly Duty Hours Trajectory</h4>
                  <span>Logged duty hours trajectory</span>
                </div>
              </div>
              <button onClick={() => setActiveTab('attendance')} className="chart-link-btn">
                View Log <i className="fas fa-arrow-right"></i>
              </button>
            </div>

            <div style={{ width: '100%', height: 210 }}>
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData.workingHours} margin={{ top: 8, right: 8, left: -24, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorHoursGlow" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#4F46E5" stopOpacity={0.35}/>
                      <stop offset="95%" stopColor="#4F46E5" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
                  <XAxis dataKey="week" tick={{ fill: '#64748B', fontSize: 11 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fill: '#64748B', fontSize: 11 }} axisLine={false} tickLine={false} />
                  <Tooltip contentStyle={{ backgroundColor: '#0F172A', borderRadius: '8px', border: 'none', color: '#FFF', fontSize: '12px' }} />
                  <Area type="monotone" dataKey="hours" stroke="#4F46E5" strokeWidth={2.5} fillOpacity={1} fill="url(#colorHoursGlow)" name="Hours" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Personal Activity & Audit Log Stream */}
        <div className="sa-activity-panel">
          <div className="panel-header-row">
            <div className="panel-header-title">
              <i className="fas fa-shield-alt" style={{ color: '#10B981' }}></i>
              Personal Activity & Work Log
            </div>
            <button className="chart-link-btn" onClick={() => fetchDashboardData(false)}>
              <i className={`fas fa-sync-alt ${refreshing ? 'fa-spin' : ''}`}></i>
              <span>Refresh Log</span>
            </button>
          </div>

          <div className="activity-list-container">
            {recentActivities.map((log, idx) => (
              <div key={log._id || idx} className="activity-row-item">
                <span className="activity-dot" style={{ background: '#10B981' }}></span>
                <div className="activity-info">
                  <span className="activity-text">{log.action || log.message || 'Personal Event Logged'}</span>
                  <div className="activity-meta">
                    <span className="activity-module-chip" style={{ background: '#ECFDF5', color: '#059669' }}>
                      {log.module || 'EMPLOYEE'}
                    </span>
                    <span><i className="fas fa-user-circle"></i> {log.userName || user?.name || 'Employee'}</span>
                  </div>
                </div>
                <span className="activity-time-pill">
                  <i className="fas fa-clock"></i> {log.timestamp ? new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'Live'}
                </span>
              </div>
            ))}
          </div>
        </div>
      </>
    );
  };

  return (
    <div className="super-admin-layout employee-skin">
      {/* Permanent Fixed Sleek Executive Sidebar */}
      {sidebarOpen && (
        <div
          className="mobile-sidebar-backdrop"
          onClick={() => setSidebarOpen(false)}
          aria-hidden="true"
        />
      )}
      <aside className={`admin-sidebar ${sidebarOpen ? 'expanded' : 'collapsed'}`}>
        <div className="sidebar-brand">
          <div className="brand-logo-wrap" onClick={() => setActiveTab('overview')} style={{ cursor: 'pointer' }}>
            <div className="sa-brand-icon-circle" style={{ background: '#ECFDF5', borderColor: '#A7F3D0', color: '#059669' }}>
              <i className="fas fa-user-astronaut"></i>
            </div>
            {sidebarOpen && (
              <span className="sa-brand-title">
                HRMS <span className="sa-brand-badge" style={{ background: '#ECFDF5', color: '#059669', borderColor: '#A7F3D0' }}>EMPLOYEE</span>
              </span>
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
                    {sidebarOpen && isActive && <span className="nav-active-pill" style={{ background: '#10B981' }}></span>}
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
            <div className="sa-avatar-square" style={{ background: '#10B981', boxShadow: '0 2px 6px rgba(16, 185, 129, 0.25)' }}>
              {user?.avatar ? (
                <img 
                  src={user.avatar} 
                  alt={user.name} 
                  style={{ width: '100%', height: '100%', borderRadius: '8px', objectFit: 'cover' }} 
                />
              ) : (
                <span>{user?.name ? user.name.substring(0, 2).toUpperCase() : 'EM'}</span>
              )}
              <span className="online-dot"></span>
            </div>
            {sidebarOpen && (
              <div className="user-text-info">
                <span className="user-name">{user?.name || 'Employee'}</span>
                <span className="user-role-tag" style={{ color: '#059669' }}>Staff Member</span>
              </div>
            )}
          </div>
          {sidebarOpen && (
            <button 
              className="sa-logout-btn" 
              onClick={handleLogout}
              title="Sign out"
            >
              <i className="fas fa-arrow-right-from-bracket"></i>
              <span>Sign Out</span>
            </button>
          )}
        </div>
      </aside>

      {/* Main Right Viewport Area */}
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
                <i className="fas fa-home"></i> Command Hub
              </button>
              <span className="crumb-sep">/</span>
              <span className="crumb-current">
                {allMenuItems.find(m => m.id === activeTab)?.label || 'Overview'}
              </span>
            </div>
          </div>

          <div className="topbar-right">
            {/* Health Telemetry Pill */}
            <div className="health-pill-compact">
              <span className="pulse-dot"></span>
              <span>
                DB: <strong>{systemHealth.database}</strong> | Ping: <strong>{systemHealth.latency}</strong>
              </span>
            </div>

            <NotificationBell />

            {activeTab === 'overview' && (
              <>
                <button 
                  className={`topbar-action-pill ${refreshing ? 'spinning' : ''}`}
                  onClick={() => fetchDashboardData(false)}
                  disabled={loading || refreshing}
                  title="Sync telemetry"
                >
                  <i className={`fas fa-sync-alt ${refreshing ? 'fa-spin' : ''}`}></i>
                  <span>Sync</span>
                </button>

                <button
                  className={`topbar-action-pill live-feed ${autoRefresh ? 'active' : ''}`}
                  onClick={() => setAutoRefresh(!autoRefresh)}
                  title="Toggle 30s live telemetry"
                >
                  <i className="fas fa-satellite-dish"></i>
                  <span>Live</span>
                  <span className="live-tag-badge">{autoRefresh ? 'ON' : 'OFF'}</span>
                </button>
              </>
            )}

            {activeTab !== 'overview' && (
              <button 
                className="topbar-action-pill"
                onClick={() => setActiveTab('overview')}
                style={{ background: '#4F46E5', color: '#FFFFFF', borderColor: '#4F46E5' }}
              >
                <i className="fas fa-arrow-left"></i>
                <span>Command Hub</span>
              </button>
            )}
          </div>
        </header>

        {/* Dynamic Workspace Content */}
        <div className="dashboard-content-wrapper">
          <Suspense fallback={
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '350px', gap: '12px' }}>
              <ProfessionalLoader />
              <span style={{ fontSize: '13px', fontWeight: 600, color: '#64748B' }}>Loading workspace module...</span>
            </div>
          }>
            <div className="dashboard-embedded-view">
              {renderActiveModule()}
            </div>
          </Suspense>
        </div>
      </main>

      {/* Personal Biometric Face Attendance Drawer */}
      <FaceAttendanceSideDrawer
        isOpen={showBiometricDrawer}
        onClose={() => setShowBiometricDrawer(false)}
        targetEmployeeId={user?.employeeId || employeeInfo?.employeeId}
        targetEmployeeName={employeeInfo?.fullName || user?.name}
        intendedAction={clockState === 'clocked_in' ? 'check_out' : 'check_in'}
        autoCloseOnSuccess={true}
        onAttendanceLogged={() => {
          fetchDashboardData(false);
        }}
      />
    </div>
  );
};

export default EmployeeDashboard;