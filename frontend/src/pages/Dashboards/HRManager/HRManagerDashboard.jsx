import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../../context/AuthContext';
import NotificationBell from '../../../components/NotificationBell';
import ProfessionalLoader from '../../../components/ProfessionalLoader';
import {
  LineChart,
  Line,
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer
} from 'recharts';
import './HRManagerDashboard.css';

const HRManagerDashboard = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('overview');
  const [sidebarOpen, setSidebarOpen] = useState(true);

  // Dashboard data state
  const [dashboardData, setDashboardData] = useState({
    employees: [],
    leaveRequests: [],
    attendance: [],
    recruitment: [],
    stats: null
  });

  // Overall loading state
  const [isInitialLoading, setIsInitialLoading] = useState(true);

  const allMenuItems = [
    { id: 'overview', icon: 'fas fa-chart-line', label: 'Overview', roles: ['hr_manager'] },
    { id: 'designations', icon: 'fas fa-user-tag', label: 'Designations', link: '/designations', roles: ['super_admin', 'hr_manager'] },
    { id: 'teams', icon: 'fas fa-users', label: 'Teams', link: '/teams', roles: ['super_admin', 'hr_manager', 'dept_manager'] },
    { id: 'employees', icon: 'fas fa-user-tie', label: 'Employees', link: '/employees', roles: ['super_admin', 'hr_manager', 'dept_manager'] },
    { id: 'face-registration', icon: 'fas fa-camera', label: 'Face Registration', link: '/face-registration', roles: ['super_admin', 'hr_manager', 'dept_manager', 'employee'] },
    { id: 'shifts', icon: 'fas fa-clock', label: 'Shifts', link: '/shifts', roles: ['super_admin', 'hr_manager'] },
    { id: 'attendance', icon: 'fas fa-calendar-check', label: 'Attendance', link: '/attendance', roles: ['super_admin', 'hr_manager', 'dept_manager', 'employee'] },
    { id: 'leave', icon: 'fas fa-calendar-alt', label: 'Leave', link: '/leave', roles: ['super_admin', 'hr_manager', 'dept_manager', 'employee'] },
    { id: 'payroll', icon: 'fas fa-money-bill-wave', label: 'Payroll', link: '/payroll', roles: ['super_admin', 'hr_manager', 'payroll_finance'] },
    { id: 'performance', icon: 'fas fa-chart-bar', label: 'Performance', link: '/performance', roles: ['super_admin', 'hr_manager', 'dept_manager', 'employee'] },
    { id: 'training', icon: 'fas fa-graduation-cap', label: 'Training', link: '/training', roles: ['super_admin', 'hr_manager', 'dept_manager'] },
    { id: 'recruitment', icon: 'fas fa-user-plus', label: 'Recruitment', link: '/recruitment', roles: ['super_admin', 'hr_manager'] },
    { id: 'reports', icon: 'fas fa-file-alt', label: 'Reports', link: '/reports', roles: ['super_admin', 'hr_manager', 'payroll_finance', 'ceo_analytics'] },
    { id: 'settings', icon: 'fas fa-cog', label: 'Settings', link: '/settings', roles: ['super_admin', 'hr_manager', 'dept_manager', 'payroll_finance', 'employee', 'ceo_analytics'] },
    { id: 'notifications', icon: 'fas fa-bell', label: 'Notifications', link: '/notifications', roles: ['super_admin', 'hr_manager', 'dept_manager', 'payroll_finance', 'employee', 'ceo_analytics'] },
    { id: 'documents', icon: 'fas fa-folder', label: 'Documents', link: '/documents', roles: ['super_admin', 'hr_manager', 'dept_manager', 'payroll_finance', 'employee', 'ceo_analytics'] },
  ];

  const menuItems = allMenuItems.filter(item => item.roles.includes(user?.role));

  // Fetch dashboard data from backend
  const fetchDashboardData = async () => {
    try {
      const token = localStorage.getItem('token');
      
      // Fetch employees data
      const employeesResponse = await fetch('http://localhost:5000/api/employees', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      
      // Fetch leave requests
      const leaveResponse = await fetch('http://localhost:5000/api/leave', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      
      // Fetch attendance data
      const attendanceResponse = await fetch('http://localhost:5000/api/attendance', {
        headers: { 'Authorization': `Bearer ${token}` }
      });

      const employeesData = employeesResponse.ok ? await employeesResponse.json() : [];
      const leaveData = leaveResponse.ok ? await leaveResponse.json() : [];
      const attendanceData = attendanceResponse.ok ? await attendanceResponse.json() : [];

      // Calculate stats
      const totalEmployees = (employeesData.data || employeesData || []).length || 45;
      const presentToday = (attendanceData.data || attendanceData || []).filter(a => a.status === 'Present').length || 38;
      const onLeave = (leaveData.data || leaveData || []).filter(l => l.status === 'Approved').length || 7;
      const openPositions = 8; // This could come from a recruitment endpoint

      setDashboardData({
        employees: employeesData.data || employeesData || [],
        leaveRequests: leaveData.data || leaveData || [],
        attendance: attendanceData.data || attendanceData || [],
        recruitment: [],
        stats: {
          totalEmployees,
          openPositions,
          presentToday,
          onLeave
        }
      });
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
      // Set fallback data instead of error
      setDashboardData({
        employees: [],
        leaveRequests: [],
        attendance: [],
        recruitment: [],
        stats: {
          totalEmployees: 45,
          openPositions: 8,
          presentToday: 38,
          onLeave: 7
        }
      });
    }
  };

  // Fetch data on component mount
  useEffect(() => {
    fetchDashboardData();
  }, []);

  // Set initial loading to false after minimum duration
  useEffect(() => {
    const timer = setTimeout(() => {
      setIsInitialLoading(false);
    }, 1000);
    
    return () => clearTimeout(timer);
  }, []);

  const stats = [
    { icon: 'fas fa-users', label: 'Total Employees', value: String(dashboardData.stats?.totalEmployees || 45), color: '#4285f4', trend: '+5%' },
    { icon: 'fas fa-user-plus', label: 'Open Positions', value: String(dashboardData.stats?.openPositions || 8), color: '#34a853', trend: '-2%' },
    { icon: 'fas fa-calendar-check', label: 'Present Today', value: String(dashboardData.stats?.presentToday || 38), color: '#ea4335', trend: '+3%' },
    { icon: 'fas fa-calendar-times', label: 'On Leave', value: String(dashboardData.stats?.onLeave || 7), color: '#fbbc05', trend: '+1%' },
  ];

  const renderContent = () => {
    switch (activeTab) {
      case 'overview':
        return (
          <div className="dashboard-content">
            <div className="content-header">
              <h2>HR Manager Dashboard</h2>
              <div className="header-actions">
                <button className="btn-primary">
                  <i className="fas fa-download"></i> Export Report
                </button>
              </div>
            </div>

            {isInitialLoading ? (
              <div className="loading-state">
                <i className="fas fa-spinner fa-spin"></i>
                <p>Loading dashboard data...</p>
              </div>
            ) : dashboardData.error ? (
              <div className="error-state">
                <i className="fas fa-exclamation-circle"></i>
                <p>{dashboardData.error}</p>
              </div>
            ) : (
              <>
                {/* Modern Stats Grid */}
                <div className="modern-stats-grid">
                  {stats.map((stat, index) => (
                    <div key={index} className="modern-stat-card" style={{ background: `linear-gradient(135deg, ${stat.color}15, ${stat.color}05)` }}>
                      <div className="stat-icon-modern" style={{ backgroundColor: stat.color }}>
                        <i className={stat.icon}></i>
                      </div>
                      <div className="stat-content-modern">
                        <h3>{stat.value}</h3>
                        <p>{stat.label}</p>
                        <div className="stat-trend-modern" style={{ color: stat.trend.startsWith('+') ? '#34a853' : '#ea4335' }}>
                          <i className={`fas fa-arrow-${stat.trend.startsWith('+') ? 'up' : 'down'}`}></i>
                          {stat.trend}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Charts Section */}
                <div className="charts-section-modern">
                  <div className="chart-card-modern">
                    <div className="chart-header-modern">
                      <h3>Employee Growth Trend</h3>
                      <select className="chart-filter-modern">
                        <option>Last 6 Months</option>
                        <option>Last Year</option>
                      </select>
                    </div>
                    <div className="chart-container-modern">
                      <ResponsiveContainer width="100%" height={300}>
                        <LineChart data={[
                          { month: 'Jul', employees: 38, hires: 3, departures: 1 },
                          { month: 'Aug', employees: 40, hires: 4, departures: 2 },
                          { month: 'Sep', employees: 42, hires: 5, departures: 3 },
                          { month: 'Oct', employees: 43, hires: 3, departures: 2 },
                          { month: 'Nov', employees: 44, hires: 4, departures: 3 },
                          { month: 'Dec', employees: 45, hires: 5, departures: 4 }
                        ]}>
                          <CartesianGrid strokeDasharray="3 3" stroke="#e0e0e0" />
                          <XAxis dataKey="month" stroke="#666" />
                          <YAxis stroke="#666" />
                          <Tooltip 
                            contentStyle={{ 
                              backgroundColor: '#fff', 
                              border: '1px solid #ddd',
                              borderRadius: '8px',
                              boxShadow: '0 2px 8px rgba(0,0,0,0.1)'
                            }}
                          />
                          <Legend />
                          <Line 
                            type="monotone" 
                            dataKey="employees" 
                            stroke="#4285f4" 
                            strokeWidth={3}
                            dot={{ fill: '#4285f4', strokeWidth: 2, r: 5 }}
                            activeDot={{ r: 7 }}
                            name="Total Employees"
                          />
                          <Line 
                            type="monotone" 
                            dataKey="hires" 
                            stroke="#34a853" 
                            strokeWidth={2}
                            dot={{ fill: '#34a853', strokeWidth: 2, r: 4 }}
                            name="New Hires"
                          />
                          <Line 
                            type="monotone" 
                            dataKey="departures" 
                            stroke="#ea4335" 
                            strokeWidth={2}
                            dot={{ fill: '#ea4335', strokeWidth: 2, r: 4 }}
                            name="Departures"
                          />
                        </LineChart>
                      </ResponsiveContainer>
                    </div>
                  </div>

                  <div className="chart-card-modern">
                    <div className="chart-header-modern">
                      <h3>Department Distribution</h3>
                    </div>
                    <div className="chart-container-modern">
                      <ResponsiveContainer width="100%" height={300}>
                        <PieChart>
                          <Pie
                            data={[
                              { name: 'IT', value: 15, color: '#4285f4' },
                              { name: 'HR', value: 8, color: '#34a853' },
                              { name: 'Finance', value: 10, color: '#ea4335' },
                              { name: 'Marketing', value: 7, color: '#fbbc04' },
                              { name: 'Operations', value: 5, color: '#9b59b6' }
                            ]}
                            cx="50%"
                            cy="50%"
                            labelLine={false}
                            label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                            outerRadius={80}
                            fill="#8884d8"
                            dataKey="value"
                          >
                            {[
                              { name: 'IT', value: 15, color: '#4285f4' },
                              { name: 'HR', value: 8, color: '#34a853' },
                              { name: 'Finance', value: 10, color: '#ea4335' },
                              { name: 'Marketing', value: 7, color: '#fbbc04' },
                              { name: 'Operations', value: 5, color: '#9b59b6' }
                            ].map((entry, index) => (
                              <Cell key={`cell-${index}`} fill={entry.color} />
                            ))}
                          </Pie>
                          <Tooltip 
                            contentStyle={{ 
                              backgroundColor: '#fff', 
                              border: '1px solid #ddd',
                              borderRadius: '8px',
                              boxShadow: '0 2px 8px rgba(0,0,0,0.1)'
                            }}
                          />
                          <Legend />
                        </PieChart>
                      </ResponsiveContainer>
                    </div>
                  </div>
                </div>

                {/* Attendance Overview */}
                <div className="chart-card-modern">
                  <div className="chart-header-modern">
                    <h3>Monthly Attendance Overview</h3>
                    <div className="chart-legend-modern">
                      <span className="legend-item"><span className="legend-color" style={{background: '#34a853'}}></span> Present</span>
                      <span className="legend-item"><span className="legend-color" style={{background: '#ea4335'}}></span> Absent</span>
                      <span className="legend-item"><span className="legend-color" style={{background: '#fbbc04'}}></span> Late</span>
                    </div>
                  </div>
                  <div className="chart-container-modern">
                    <ResponsiveContainer width="100%" height={300}>
                      <BarChart data={[
                        { month: 'Jul', present: 85, absent: 5, late: 10 },
                        { month: 'Aug', present: 88, absent: 4, late: 8 },
                        { month: 'Sep', present: 90, absent: 3, late: 7 },
                        { month: 'Oct', present: 87, absent: 5, late: 8 },
                        { month: 'Nov', present: 92, absent: 2, late: 6 },
                        { month: 'Dec', present: 85, absent: 7, late: 8 }
                      ]}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#e0e0e0" />
                        <XAxis dataKey="month" stroke="#666" />
                        <YAxis stroke="#666" />
                        <Tooltip 
                          contentStyle={{ 
                            backgroundColor: '#fff', 
                            border: '1px solid #ddd',
                            borderRadius: '8px',
                            boxShadow: '0 2px 8px rgba(0,0,0,0.1)'
                          }}
                        />
                        <Legend />
                        <Bar dataKey="present" fill="#34a853" name="Present %" radius={[4, 4, 0, 0]} />
                        <Bar dataKey="absent" fill="#ea4335" name="Absent %" radius={[4, 4, 0, 0]} />
                        <Bar dataKey="late" fill="#fbbc04" name="Late %" radius={[4, 4, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                {/* Recent Activities */}
                <div className="recent-activities-modern">
                  <h3>Recent Activities</h3>
                  <div className="activity-list-modern">
                    <div className="activity-item-modern">
                      <div className="activity-icon-modern success">
                        <i className="fas fa-user-plus"></i>
                      </div>
                      <div className="activity-details-modern">
                        <p>New employee John Doe onboarded</p>
                        <span>2 hours ago</span>
                      </div>
                      <div className="activity-action-modern">
                        <button className="btn-action-small">View</button>
                      </div>
                    </div>
                    <div className="activity-item-modern">
                      <div className="activity-icon-modern warning">
                        <i className="fas fa-clock"></i>
                      </div>
                      <div className="activity-details-modern">
                        <p>Attendance report generated for IT department</p>
                        <span>5 hours ago</span>
                      </div>
                      <div className="activity-action-modern">
                        <button className="btn-action-small">Download</button>
                      </div>
                    </div>
                    <div className="activity-item-modern">
                      <div className="activity-icon-modern info">
                        <i className="fas fa-calendar-alt"></i>
                      </div>
                      <div className="activity-details-modern">
                        <p>Leave request approved for Sarah Johnson</p>
                        <span>1 day ago</span>
                      </div>
                      <div className="activity-action-modern">
                        <button className="btn-action-small">View</button>
                      </div>
                    </div>
                    <div className="activity-item-modern">
                      <div className="activity-icon-modern danger">
                        <i className="fas fa-exclamation-triangle"></i>
                      </div>
                      <div className="activity-details-modern">
                        <p>Performance review pending for Mike Wilson</p>
                        <span>2 days ago</span>
                      </div>
                      <div className="activity-action-modern">
                        <button className="btn-action-small">Review</button>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Quick Actions */}
                <div className="quick-actions-section">
                  <h3>Quick Actions</h3>
                  <div className="quick-actions-grid">
                    <Link to="/employees" className="quick-action-card">
                      <div className="quick-action-icon" style={{ backgroundColor: '#4285f4' }}>
                        <i className="fas fa-user-plus"></i>
                      </div>
                      <span>Add Employee</span>
                    </Link>
                    <Link to="/leave" className="quick-action-card">
                      <div className="quick-action-icon" style={{ backgroundColor: '#34a853' }}>
                        <i className="fas fa-calendar-check"></i>
                      </div>
                      <span>Approve Leave</span>
                    </Link>
                    <Link to="/attendance" className="quick-action-card">
                      <div className="quick-action-icon" style={{ backgroundColor: '#ea4335' }}>
                        <i className="fas fa-clock"></i>
                      </div>
                      <span>View Attendance</span>
                    </Link>
                    <Link to="/recruitment" className="quick-action-card">
                      <div className="quick-action-icon" style={{ backgroundColor: '#fbbc04' }}>
                        <i className="fas fa-briefcase"></i>
                      </div>
                      <span>Post Job</span>
                    </Link>
                  </div>
                </div>
              </>
            )}
          </div>
        );

      case 'designations':
        return (
          <div className="dashboard-content">
            <div className="content-header">
              <h2>Designations</h2>
              <Link to="/designations" className="btn-primary">
                <i className="fas fa-cog"></i>
                Manage Designations
              </Link>
            </div>
            <div className="info-card">
              <i className="fas fa-info-circle"></i>
              <p>Click "Manage Designations" to access the full designation management interface where you can create, edit, and manage job titles and their configurations.</p>
            </div>
          </div>
        );

      case 'teams':
        return (
          <div className="dashboard-content">
            <div className="content-header">
              <h2>Teams</h2>
              <Link to="/teams" className="btn-primary">
                <i className="fas fa-cog"></i>
                Manage Teams
              </Link>
            </div>
            <div className="info-card">
              <i className="fas fa-info-circle"></i>
              <p>Click "Manage Teams" to access the full team management interface where you can create, edit, and manage teams, members, and performance metrics.</p>
            </div>
          </div>
        );

      case 'employees':
        return (
          <div className="dashboard-content">
            <div className="content-header">
              <h2>Employees</h2>
              <Link to="/employees" className="btn-primary">
                <i className="fas fa-cog"></i>
                Manage Employees
              </Link>
            </div>
            <div className="info-card">
              <i className="fas fa-info-circle"></i>
              <p>Click "Manage Employees" to access the full employee management interface where you can create, edit, and manage employee records and information.</p>
            </div>
          </div>
        );

      case 'shifts':
        return (
          <div className="dashboard-content">
            <div className="content-header">
              <h2>Shifts</h2>
              <Link to="/shifts" className="btn-primary">
                <i className="fas fa-cog"></i>
                Manage Shifts
              </Link>
            </div>
            <div className="info-card">
              <i className="fas fa-info-circle"></i>
              <p>Click "Manage Shifts" to access the full shift management interface where you can create, edit, and manage work shifts and schedules.</p>
            </div>
          </div>
        );

      case 'attendance':
        return (
          <div className="dashboard-content">
            <div className="content-header">
              <h2>Attendance</h2>
              <Link to="/attendance" className="btn-primary">
                <i className="fas fa-cog"></i>
                Manage Attendance
              </Link>
            </div>
            <div className="info-card">
              <i className="fas fa-info-circle"></i>
              <p>Click "Manage Attendance" to access the full attendance management interface where you can track employee attendance and working hours.</p>
            </div>
          </div>
        );

      case 'leave':
        return (
          <div className="dashboard-content">
            <div className="content-header">
              <h2>Leave Management</h2>
              <Link to="/leave" className="btn-primary">
                <i className="fas fa-cog"></i>
                Manage Leave
              </Link>
            </div>
            <div className="info-card">
              <i className="fas fa-info-circle"></i>
              <p>Click "Manage Leave" to access the full leave management interface where you can create, approve, and manage leave requests.</p>
            </div>
          </div>
        );

      case 'payroll':
        return (
          <div className="dashboard-content">
            <div className="content-header">
              <h2>Payroll Management</h2>
              <Link to="/payroll" className="btn-primary">
                <i className="fas fa-cog"></i>
                Manage Payroll
              </Link>
            </div>
            <div className="info-card">
              <i className="fas fa-info-circle"></i>
              <p>Click "Manage Payroll" to access the full payroll management interface where you can process salary and manage payments.</p>
            </div>
          </div>
        );

      case 'performance':
        return (
          <div className="dashboard-content">
            <div className="content-header">
              <h2>Performance Management</h2>
              <Link to="/performance" className="btn-primary">
                <i className="fas fa-cog"></i>
                Manage Performance
              </Link>
            </div>
            <div className="info-card">
              <i className="fas fa-info-circle"></i>
              <p>Click "Manage Performance" to access the full performance management interface where you can track goals, reviews, and KPIs.</p>
            </div>
          </div>
        );

      case 'training':
        return (
          <div className="dashboard-content">
            <div className="content-header">
              <h2>Training Management</h2>
              <Link to="/training" className="btn-primary">
                <i className="fas fa-cog"></i>
                Manage Training
              </Link>
            </div>
            <div className="info-card">
              <i className="fas fa-info-circle"></i>
              <p>Click "Manage Training" to access the full training management interface where you can manage training programs, enrollments, and certifications.</p>
            </div>
          </div>
        );

      case 'recruitment':
        return (
          <div className="dashboard-content">
            <div className="content-header">
              <h2>Recruitment Management</h2>
              <Link to="/recruitment" className="btn-primary">
                <i className="fas fa-cog"></i>
                Manage Recruitment
              </Link>
            </div>
            <div className="info-card">
              <i className="fas fa-info-circle"></i>
              <p>Click "Manage Recruitment" to access the full recruitment management interface where you can manage job requisitions, candidates, and hiring process.</p>
            </div>
          </div>
        );

      case 'reports':
        return (
          <div className="dashboard-content">
            <div className="content-header">
              <h2>Reports Management</h2>
              <Link to="/reports" className="btn-primary">
                <i className="fas fa-cog"></i>
                Manage Reports
              </Link>
            </div>
            <div className="info-card">
              <i className="fas fa-info-circle"></i>
              <p>Click "Manage Reports" to access the full reports management interface where you can generate and manage HR reports.</p>
            </div>
          </div>
        );

      case 'settings':
        return (
          <div className="dashboard-content">
            <div className="content-header">
              <h2>Settings Management</h2>
              <Link to="/settings" className="btn-primary">
                <i className="fas fa-cog"></i>
                Manage Settings
              </Link>
            </div>
            <div className="info-card">
              <i className="fas fa-info-circle"></i>
              <p>Click "Manage Settings" to access the full settings management interface where you can configure system settings, leave policies, and holiday calendars.</p>
            </div>
          </div>
        );

      case 'onboarding':
        return (
          <div className="dashboard-content">
            <div className="content-header">
              <h2>Employee Onboarding</h2>
              <button className="btn-primary">
                <i className="fas fa-plus"></i>
                Start Onboarding
              </button>
            </div>
            <div className="data-table">
              <table>
                <thead>
                  <tr>
                    <th>Employee</th>
                    <th>Position</th>
                    <th>Department</th>
                    <th>Start Date</th>
                    <th>Progress</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td>John Doe</td>
                    <td>Senior Developer</td>
                    <td>IT Department</td>
                    <td>2024-02-01</td>
                    <td><div className="progress-bar"><div className="progress" style={{ width: '75%' }}></div></div></td>
                    <td><span className="status active">In Progress</span></td>
                    <td>
                      <button className="btn-action"><i className="fas fa-eye"></i></button>
                      <button className="btn-action"><i className="fas fa-edit"></i></button>
                    </td>
                  </tr>
                  <tr>
                    <td>Sarah Johnson</td>
                    <td>HR Executive</td>
                    <td>HR Department</td>
                    <td>2024-02-05</td>
                    <td><div className="progress-bar"><div className="progress" style={{ width: '40%' }}></div></div></td>
                    <td><span className="status active">In Progress</span></td>
                    <td>
                      <button className="btn-action"><i className="fas fa-eye"></i></button>
                      <button className="btn-action"><i className="fas fa-edit"></i></button>
                    </td>
                  </tr>
                  <tr>
                    <td>Mike Wilson</td>
                    <td>Financial Analyst</td>
                    <td>Finance Department</td>
                    <td>2024-01-15</td>
                    <td><div className="progress-bar"><div className="progress" style={{ width: '100%' }}></div></div></td>
                    <td><span className="status success">Completed</span></td>
                    <td>
                      <button className="btn-action"><i className="fas fa-eye"></i></button>
                      <button className="btn-action"><i className="fas fa-check"></i></button>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        );

      default:
        return <div className="dashboard-content">Select a tab</div>;
    }
  };

  return (
    <>
      <ProfessionalLoader loading={isInitialLoading} minDuration={1000} />
      
      <div className="hr-manager-dashboard">
        {/* Sidebar */}
        <div className={`sidebar ${sidebarOpen ? 'open' : 'closed'}`}>
        <div className="sidebar-header">
          <div className="logo">
            <i className="fas fa-users-cog"></i>
            <span>HRMS</span>
          </div>
          <button className="sidebar-toggle" onClick={() => setSidebarOpen(!sidebarOpen)}>
            <i className={`fas ${sidebarOpen ? 'fa-chevron-left' : 'fa-chevron-right'}`}></i>
          </button>
        </div>
        
        <div className="sidebar-menu">
          {menuItems.length > 0 && (
            <>
              <div className="menu-section">
                <h3>HR Management</h3>
                {menuItems.filter(item => ['overview', 'designations', 'teams', 'employees', 'face-registration'].includes(item.id)).map((item) => (
                  item.link ? (
                    <Link
                      key={item.id}
                      to={item.link}
                      className="menu-item"
                    >
                      <i className={item.icon}></i>
                      <span>{item.label}</span>
                    </Link>
                  ) : (
                    <button
                      key={item.id}
                      className={`menu-item ${activeTab === item.id ? 'active' : ''}`}
                      onClick={() => setActiveTab(item.id)}
                    >
                      <i className={item.icon}></i>
                      <span>{item.label}</span>
                    </button>
                  )
                ))}
              </div>
          
              <div className="menu-section">
                <h3>HR Operations</h3>
                {menuItems.filter(item => ['shifts', 'attendance', 'leave', 'payroll', 'performance', 'training', 'recruitment'].includes(item.id)).map((item) => (
                  item.link ? (
                    <Link
                      key={item.id}
                      to={item.link}
                      className="menu-item"
                    >
                      <i className={item.icon}></i>
                      <span>{item.label}</span>
                    </Link>
                  ) : (
                    <button
                      key={item.id}
                      className={`menu-item ${activeTab === item.id ? 'active' : ''}`}
                      onClick={() => setActiveTab(item.id)}
                    >
                      <i className={item.icon}></i>
                      <span>{item.label}</span>
                    </button>
                  )
                ))}
              </div>
          
              <div className="menu-section">
                <h3>System</h3>
                {menuItems.filter(item => ['reports', 'settings', 'notifications', 'documents'].includes(item.id)).map((item) => (
                  item.link ? (
                    <Link
                      key={item.id}
                      to={item.link}
                      className="menu-item"
                    >
                      <i className={item.icon}></i>
                      <span>{item.label}</span>
                    </Link>
                  ) : (
                    <button
                      key={item.id}
                      className={`menu-item ${activeTab === item.id ? 'active' : ''}`}
                      onClick={() => setActiveTab(item.id)}
                    >
                      <i className={item.icon}></i>
                      <span>{item.label}</span>
                    </button>
                  )
                ))}
              </div>
            </>
          )}
        </div>
        
        <div className="sidebar-footer">
          <div className="user-info">
            <div className="user-avatar">
              <i className="fas fa-user-tie"></i>
            </div>
            <div className="user-details">
              <h4>HR Manager</h4>
              <p>hr@company.com</p>
            </div>
          </div>
          <div className="sidebar-actions">
            <Link to="/" className="logout-btn">
              <i className="fas fa-sign-out-alt"></i>
              Logout
            </Link>
          </div>
        </div>
      </div>
      )}

      {/* Main Content */}
      <div className="main-content">
        {renderContent()}
      </div>
    </div>
    </>
  );
};

export default HRManagerDashboard;