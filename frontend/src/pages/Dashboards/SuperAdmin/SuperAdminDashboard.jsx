import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../../context/AuthContext';
import NotificationBell from '../../../components/NotificationBell';
import './SuperAdminDashboard.css';

const SuperAdminDashboard = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('overview');
  const [sidebarOpen, setSidebarOpen] = useState(true);

  const allMenuItems = [
    { id: 'overview', icon: 'fas fa-chart-line', label: 'Overview', roles: ['super_admin'] },
    { id: 'organizations', icon: 'fas fa-building', label: 'Organizations', link: '/organizations', roles: ['super_admin'] },
    { id: 'branches', icon: 'fas fa-code-branch', label: 'Branches', link: '/branches', roles: ['super_admin'] },
    { id: 'departments', icon: 'fas fa-sitemap', label: 'Departments', link: '/departments', roles: ['super_admin', 'hr_manager'] },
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

  const stats = [
    { icon: 'fas fa-building', label: 'Organizations', value: '12', color: '#4285f4' },
    { icon: 'fas fa-code-branch', label: 'Branches', value: '45', color: '#34a853' },
    { icon: 'fas fa-sitemap', label: 'Departments', value: '28', color: '#ea4335' },
    { icon: 'fas fa-users', label: 'Employees', value: '1,234', color: '#fbbc05' },
  ];

  const renderContent = () => {
    switch (activeTab) {
      case 'overview':
        return (
          <div className="dashboard-content">
            <h2>Dashboard Overview</h2>
            <div className="stats-grid">
              {stats.map((stat, index) => (
                <div key={index} className="stat-card" style={{ borderLeft: `4px solid ${stat.color}` }}>
                  <div className="stat-icon" style={{ backgroundColor: `${stat.color}20`, color: stat.color }}>
                    <i className={stat.icon}></i>
                  </div>
                  <div className="stat-info">
                    <h3>{stat.value}</h3>
                    <p>{stat.label}</p>
                  </div>
                </div>
              ))}
            </div>
            
            <div className="recent-activities">
              <h3>Recent Activities</h3>
              <div className="activity-list">
                <div className="activity-item">
                  <div className="activity-icon success">
                    <i className="fas fa-user-plus"></i>
                  </div>
                  <div className="activity-details">
                    <p>New employee added to IT Department</p>
                    <span>2 minutes ago</span>
                  </div>
                </div>
                <div className="activity-item">
                  <div className="activity-icon warning">
                    <i className="fas fa-building"></i>
                  </div>
                  <div className="activity-details">
                    <p>New branch created in Lahore</p>
                    <span>1 hour ago</span>
                  </div>
                </div>
                <div className="activity-item">
                  <div className="activity-icon info">
                    <i className="fas fa-sitemap"></i>
                  </div>
                  <div className="activity-details">
                    <p>Finance department updated permissions</p>
                    <span>3 hours ago</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        );

      case 'organizations':
        return (
          <div className="dashboard-content">
            <div className="content-header">
              <h2>Organizations</h2>
              <Link to="/organizations" className="btn-primary">
                <i className="fas fa-cog"></i>
                Manage Organizations
              </Link>
            </div>
            <div className="info-card">
              <i className="fas fa-info-circle"></i>
              <p>Click "Manage Organizations" to access the full organization management interface where you can create, edit, and manage organizations.</p>
            </div>
          </div>
        );

      case 'branches':
        return (
          <div className="dashboard-content">
            <div className="content-header">
              <h2>Branches</h2>
              <Link to="/branches" className="btn-primary">
                <i className="fas fa-cog"></i>
                Manage Branches
              </Link>
            </div>
            <div className="info-card">
              <i className="fas fa-info-circle"></i>
              <p>Click "Manage Branches" to access the full branch management interface where you can create, edit, and manage branches.</p>
            </div>
          </div>
        );

      case 'departments':
        return (
          <div className="dashboard-content">
            <div className="content-header">
              <h2>Departments</h2>
              <Link to="/departments" className="btn-primary">
                <i className="fas fa-cog"></i>
                Manage Departments
              </Link>
            </div>
            <div className="info-card">
              <i className="fas fa-info-circle"></i>
              <p>Click "Manage Departments" to access the full department management interface where you can create, edit, and manage departments.</p>
            </div>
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

      case 'users':
        return (
          <div className="dashboard-content">
            <div className="content-header">
              <h2>Employees</h2>
              <button className="btn-primary">
                <i className="fas fa-plus"></i>
                Add Employee
              </button>
            </div>
            <div className="data-table">
              <table>
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Department</th>
                    <th>Position</th>
                    <th>Salary</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td>John Doe</td>
                    <td>john.doe@company.com</td>
                    <td>IT Department</td>
                    <td>Senior Developer</td>
                    <td>$85,000</td>
                    <td><span className="status active">Active</span></td>
                    <td>
                      <button className="btn-action"><i className="fas fa-edit"></i></button>
                      <button className="btn-action delete"><i className="fas fa-trash"></i></button>
                    </td>
                  </tr>
                  <tr>
                    <td>Jane Smith</td>
                    <td>jane.smith@company.com</td>
                    <td>HR Department</td>
                    <td>HR Manager</td>
                    <td>$75,000</td>
                    <td><span className="status active">Active</span></td>
                    <td>
                      <button className="btn-action"><i className="fas fa-edit"></i></button>
                      <button className="btn-action delete"><i className="fas fa-trash"></i></button>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        );

      case 'salary':
        return (
          <div className="dashboard-content">
            <div className="content-header">
              <h2>Salary Management</h2>
              <button className="btn-primary">
                <i className="fas fa-plus"></i>
                Add Salary Structure
              </button>
            </div>
            <div className="data-table">
              <table>
                <thead>
                  <tr>
                    <th>Position</th>
                    <th>Department</th>
                    <th>Base Salary</th>
                    <th>Bonus</th>
                    <th>Total</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td>Senior Developer</td>
                    <td>IT Department</td>
                    <td>$80,000</td>
                    <td>$5,000</td>
                    <td>$85,000</td>
                    <td><span className="status active">Active</span></td>
                    <td>
                      <button className="btn-action"><i className="fas fa-edit"></i></button>
                      <button className="btn-action delete"><i className="fas fa-trash"></i></button>
                    </td>
                  </tr>
                  <tr>
                    <td>HR Manager</td>
                    <td>HR Department</td>
                    <td>$70,000</td>
                    <td>$5,000</td>
                    <td>$75,000</td>
                    <td><span className="status active">Active</span></td>
                    <td>
                      <button className="btn-action"><i className="fas fa-edit"></i></button>
                      <button className="btn-action delete"><i className="fas fa-trash"></i></button>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        );

      case 'vacation':
        return (
          <div className="dashboard-content">
            <div className="content-header">
              <h2>Vacation / Leave Management</h2>
              <button className="btn-primary">
                <i className="fas fa-plus"></i>
                Add Leave Policy
              </button>
            </div>
            <div className="data-table">
              <table>
                <thead>
                  <tr>
                    <th>Leave Type</th>
                    <th>Days Allowed</th>
                    <th>Carry Forward</th>
                    <th>Approval Required</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td>Annual Leave</td>
                    <td>20</td>
                    <td>5</td>
                    <td>Yes</td>
                    <td><span className="status active">Active</span></td>
                    <td>
                      <button className="btn-action"><i className="fas fa-edit"></i></button>
                      <button className="btn-action delete"><i className="fas fa-trash"></i></button>
                    </td>
                  </tr>
                  <tr>
                    <td>Sick Leave</td>
                    <td>10</td>
                    <td>0</td>
                    <td>No</td>
                    <td><span className="status active">Active</span></td>
                    <td>
                      <button className="btn-action"><i className="fas fa-edit"></i></button>
                      <button className="btn-action delete"><i className="fas fa-trash"></i></button>
                    </td>
                  </tr>
                  <tr>
                    <td>Maternity Leave</td>
                    <td>90</td>
                    <td>0</td>
                    <td>Yes</td>
                    <td><span className="status active">Active</span></td>
                    <td>
                      <button className="btn-action"><i className="fas fa-edit"></i></button>
                      <button className="btn-action delete"><i className="fas fa-trash"></i></button>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        );

      case 'roles':
        return (
          <div className="dashboard-content">
            <div className="content-header">
              <h2>Roles & Permissions</h2>
              <button className="btn-primary">
                <i className="fas fa-plus"></i>
                Add Role
              </button>
            </div>
            <div className="roles-grid">
              <div className="role-card">
                <div className="role-header">
                  <div className="role-icon super-admin">
                    <i className="fas fa-crown"></i>
                  </div>
                  <h3>Super Admin</h3>
                  <p>Complete system access</p>
                </div>
                <div className="role-permissions">
                  <span className="permission">All Permissions</span>
                </div>
                <div className="role-actions">
                  <button className="btn-action"><i className="fas fa-edit"></i> Edit</button>
                </div>
              </div>
              <div className="role-card">
                <div className="role-header">
                  <div className="role-icon admin">
                    <i className="fas fa-user-shield"></i>
                  </div>
                  <h3>Admin</h3>
                  <p>Organization management</p>
                </div>
                <div className="role-permissions">
                  <span className="permission">Employee Management</span>
                  <span className="permission">Department Management</span>
                  <span className="permission">Reports</span>
                </div>
                <div className="role-actions">
                  <button className="btn-action"><i className="fas fa-edit"></i> Edit</button>
                </div>
              </div>
              <div className="role-card">
                <div className="role-header">
                  <div className="role-icon manager">
                    <i className="fas fa-user-tie"></i>
                  </div>
                  <h3>Manager</h3>
                  <p>Department level access</p>
                </div>
                <div className="role-permissions">
                  <span className="permission">View Employees</span>
                  <span className="permission">Approve Leaves</span>
                  <span className="permission">Department Reports</span>
                </div>
                <div className="role-actions">
                  <button className="btn-action"><i className="fas fa-edit"></i> Edit</button>
                </div>
              </div>
              <div className="role-card">
                <div className="role-header">
                  <div className="role-icon employee">
                    <i className="fas fa-user"></i>
                  </div>
                  <h3>Employee</h3>
                  <p>Self-service access</p>
                </div>
                <div className="role-permissions">
                  <span className="permission">View Profile</span>
                  <span className="permission">Apply Leave</span>
                  <span className="permission">View Payslip</span>
                </div>
                <div className="role-actions">
                  <button className="btn-action"><i className="fas fa-edit"></i> Edit</button>
                </div>
              </div>
            </div>
          </div>
        );

      case 'permissions':
        return (
          <div className="dashboard-content">
            <div className="content-header">
              <h2>Permissions Matrix</h2>
            </div>
            <div className="permissions-matrix">
              <table>
                <thead>
                  <tr>
                    <th>Permission</th>
                    <th>Super Admin</th>
                    <th>Admin</th>
                    <th>Manager</th>
                    <th>Employee</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td>Create Organization</td>
                    <td><i className="fas fa-check text-green"></i></td>
                    <td><i className="fas fa-times text-red"></i></td>
                    <td><i className="fas fa-times text-red"></i></td>
                    <td><i className="fas fa-times text-red"></i></td>
                  </tr>
                  <tr>
                    <td>Manage Employees</td>
                    <td><i className="fas fa-check text-green"></i></td>
                    <td><i className="fas fa-check text-green"></i></td>
                    <td><i className="fas fa-check text-green"></i></td>
                    <td><i className="fas fa-times text-red"></i></td>
                  </tr>
                  <tr>
                    <td>Approve Leaves</td>
                    <td><i className="fas fa-check text-green"></i></td>
                    <td><i className="fas fa-check text-green"></i></td>
                    <td><i className="fas fa-check text-green"></i></td>
                    <td><i className="fas fa-times text-red"></i></td>
                  </tr>
                  <tr>
                    <td>View Reports</td>
                    <td><i className="fas fa-check text-green"></i></td>
                    <td><i className="fas fa-check text-green"></i></td>
                    <td><i className="fas fa-check text-green"></i></td>
                    <td><i className="fas fa-times text-red"></i></td>
                  </tr>
                  <tr>
                    <td>Apply Leave</td>
                    <td><i className="fas fa-check text-green"></i></td>
                    <td><i className="fas fa-check text-green"></i></td>
                    <td><i className="fas fa-check text-green"></i></td>
                    <td><i className="fas fa-check text-green"></i></td>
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
    <div className="super-admin-dashboard">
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
                <h3>Organization Setup</h3>
                {menuItems.filter(item => ['overview', 'organizations', 'branches', 'departments'].includes(item.id)).map((item) => (
                  item.link ? (
                    <Link
                      key={item.id}
                      to={item.link}
                      className={`menu-item ${activeTab === item.id ? 'active' : ''}`}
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
                <h3>People Management</h3>
                {menuItems.filter(item => ['designations', 'teams', 'employees', 'face-registration'].includes(item.id)).map((item) => (
                  item.link ? (
                    <Link
                      key={item.id}
                      to={item.link}
                      className={`menu-item ${activeTab === item.id ? 'active' : ''}`}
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
                <h3>Operations</h3>
                {menuItems.filter(item => ['shifts', 'attendance', 'leave', 'payroll', 'performance', 'training', 'recruitment'].includes(item.id)).map((item) => (
                  item.link ? (
                    <Link
                      key={item.id}
                      to={item.link}
                      className={`menu-item ${activeTab === item.id ? 'active' : ''}`}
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
                      className={`menu-item ${activeTab === item.id ? 'active' : ''}`}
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
              <i className="fas fa-user"></i>
            </div>
            <div className="user-details">
              <h4>Super Admin</h4>
              <p>super@hrms.com</p>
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

      {/* Main Content */}
      <div className="main-content">
        <div className="top-bar">
          <div className="breadcrumbs">
            <Link to="/">Home</Link>
            <span>/</span>
            <span>Super Admin Dashboard</span>
          </div>
          <div className="top-bar-actions">
            <NotificationBell />
            <button className="action-btn">
              <i className="fas fa-cog"></i>
            </button>
          </div>
        </div>
        
        {renderContent()}
      </div>
    </div>
  );
};

export default SuperAdminDashboard;