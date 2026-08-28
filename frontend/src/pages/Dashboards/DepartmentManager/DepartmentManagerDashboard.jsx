import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../../context/AuthContext';
import './DepartmentManagerDashboard.css';

const DepartmentManagerDashboard = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('overview');
  const [sidebarOpen, setSidebarOpen] = useState(true);

  const allMenuItems = [
    { id: 'overview', icon: 'fas fa-chart-line', label: 'Overview', roles: ['dept_manager'] },
    { id: 'employees', icon: 'fas fa-users', label: 'Department Employees', link: '/employees', roles: ['super_admin', 'hr_manager', 'dept_manager'] },
    { id: 'face-registration', icon: 'fas fa-camera', label: 'Face Registration', link: '/face-registration', roles: ['super_admin', 'hr_manager', 'dept_manager', 'employee'] },
    { id: 'attendance', icon: 'fas fa-clock', label: 'Attendance', link: '/attendance', roles: ['super_admin', 'hr_manager', 'dept_manager', 'employee'] },
    { id: 'leave', icon: 'fas fa-calendar-alt', label: 'Leave Management', link: '/leave', roles: ['super_admin', 'hr_manager', 'dept_manager', 'employee'] },
    { id: 'teams', icon: 'fas fa-users-cog', label: 'Teams', link: '/teams', roles: ['super_admin', 'hr_manager', 'dept_manager'] },
    { id: 'performance', icon: 'fas fa-chart-bar', label: 'Performance', link: '/performance', roles: ['super_admin', 'hr_manager', 'dept_manager', 'employee'] },
    { id: 'settings', icon: 'fas fa-cog', label: 'Settings', link: '/settings', roles: ['super_admin', 'hr_manager', 'dept_manager', 'payroll_finance', 'employee', 'ceo_analytics'] },
    { id: 'notifications', icon: 'fas fa-bell', label: 'Notifications', link: '/notifications', roles: ['super_admin', 'hr_manager', 'dept_manager', 'payroll_finance', 'employee', 'ceo_analytics'] },
    { id: 'documents', icon: 'fas fa-folder', label: 'Documents', link: '/documents', roles: ['super_admin', 'hr_manager', 'dept_manager', 'payroll_finance', 'employee', 'ceo_analytics'] },
  ];

  const menuItems = allMenuItems.filter(item => item.roles.includes(user?.role));

  const stats = [
    { icon: 'fas fa-users', label: 'Department Employees', value: '25', color: '#4285f4' },
    { icon: 'fas fa-calendar-check', label: 'Present Today', value: '22', color: '#34a853' },
    { icon: 'fas fa-calendar-times', label: 'On Leave', value: '3', color: '#ea4335' },
    { icon: 'fas fa-flag', label: 'Active Goals', value: '8', color: '#fbbc05' },
  ];

  const renderContent = () => {
    switch (activeTab) {
      case 'overview':
        return (
          <div className="dashboard-content">
            <h2>Department Manager Dashboard</h2>
            <div className="department-info">
              <div className="info-card">
                <h3>Current Department</h3>
                <p>IT Department</p>
                <span className="badge">Active</span>
              </div>
              <div className="info-card">
                <h3>Team Size</h3>
                <p>25 Employees</p>
                <span className="badge">Growing</span>
              </div>
              <div className="info-card">
                <h3>Manager</h3>
                <p>John Smith</p>
                <span className="badge">Manager</span>
              </div>
            </div>
            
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
                    <p>New team member assigned to development team</p>
                    <span>2 hours ago</span>
                  </div>
                </div>
                <div className="activity-item">
                  <div className="activity-icon warning">
                    <i className="fas fa-bullseye"></i>
                  </div>
                  <div className="activity-details">
                    <p>Quarterly goal achievement updated to 85%</p>
                    <span>5 hours ago</span>
                  </div>
                </div>
                <div className="activity-item">
                  <div className="activity-icon info">
                    <i className="fas fa-calendar-alt"></i>
                  </div>
                  <div className="activity-details">
                    <p>Leave request approved for team member</p>
                    <span>1 day ago</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        );

      case 'employees':
        return (
          <div className="dashboard-content">
            <div className="content-header">
              <h2>Department Employees</h2>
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
                    <th>Position</th>
                    <th>Team</th>
                    <th>Join Date</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td>John Doe</td>
                    <td>john.doe@company.com</td>
                    <td>Senior Developer</td>
                    <td>Development Team A</td>
                    <td>2023-01-15</td>
                    <td><span className="status active">Active</span></td>
                    <td>
                      <button className="btn-action"><i className="fas fa-eye"></i></button>
                      <button className="btn-action"><i className="fas fa-edit"></i></button>
                      <button className="btn-action delete"><i className="fas fa-trash"></i></button>
                    </td>
                  </tr>
                  <tr>
                    <td>Jane Smith</td>
                    <td>jane.smith@company.com</td>
                    <td>Junior Developer</td>
                    <td>Development Team B</td>
                    <td>2023-06-20</td>
                    <td><span className="status active">Active</span></td>
                    <td>
                      <button className="btn-action"><i className="fas fa-eye"></i></button>
                      <button className="btn-action"><i className="fas fa-edit"></i></button>
                      <button className="btn-action delete"><i className="fas fa-trash"></i></button>
                    </td>
                  </tr>
                  <tr>
                    <td>Mike Wilson</td>
                    <td>mike.wilson@company.com</td>
                    <td>QA Engineer</td>
                    <td>Testing Team</td>
                    <td>2023-03-10</td>
                    <td><span className="status active">Active</span></td>
                    <td>
                      <button className="btn-action"><i className="fas fa-eye"></i></button>
                      <button className="btn-action"><i className="fas fa-edit"></i></button>
                      <button className="btn-action delete"><i className="fas fa-trash"></i></button>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        );

      case 'attendance':
        return (
          <div className="dashboard-content">
            <div className="content-header">
              <h2>Department Attendance</h2>
              <div className="filter-actions">
                <select className="filter-select">
                  <option>All Teams</option>
                  <option>Development Team A</option>
                  <option>Development Team B</option>
                  <option>Testing Team</option>
                </select>
                <input type="date" className="filter-date" defaultValue="2024-01-22" />
                <button className="btn-primary">
                  <i className="fas fa-download"></i>
                  Export Report
                </button>
              </div>
            </div>
            <div className="data-table">
              <table>
                <thead>
                  <tr>
                    <th>Employee</th>
                    <th>Team</th>
                    <th>Check In</th>
                    <th>Check Out</th>
                    <th>Work Hours</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td>John Doe</td>
                    <td>Development Team A</td>
                    <td>09:00 AM</td>
                    <td>06:00 PM</td>
                    <td>9h 0m</td>
                    <td><span className="status success">Present</span></td>
                    <td>
                      <button className="btn-action"><i className="fas fa-eye"></i></button>
                      <button className="btn-action"><i className="fas fa-edit"></i></button>
                    </td>
                  </tr>
                  <tr>
                    <td>Jane Smith</td>
                    <td>Development Team B</td>
                    <td>09:15 AM</td>
                    <td>06:30 PM</td>
                    <td>9h 15m</td>
                    <td><span className="status success">Present</span></td>
                    <td>
                      <button className="btn-action"><i className="fas fa-eye"></i></button>
                      <button className="btn-action"><i className="fas fa-edit"></i></button>
                    </td>
                  </tr>
                  <tr>
                    <td>Mike Wilson</td>
                    <td>Testing Team</td>
                    <td>--</td>
                    <td>--</td>
                    <td>--</td>
                    <td><span className="status inactive">Absent</span></td>
                    <td>
                      <button className="btn-action"><i className="fas fa-eye"></i></button>
                      <button className="btn-action"><i className="fas fa-edit"></i></button>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        );

      case 'leave':
        return (
          <div className="dashboard-content">
            <div className="content-header">
              <h2>Leave Management</h2>
              <button className="btn-primary">
                <i className="fas fa-plus"></i>
                Approve Leave Request
              </button>
            </div>
            <div className="data-table">
              <table>
                <thead>
                  <tr>
                    <th>Employee</th>
                    <th>Leave Type</th>
                    <th>From</th>
                    <th>To</th>
                    <th>Days</th>
                    <th>Reason</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td>John Doe</td>
                    <td>Annual Leave</td>
                    <td>2024-02-15</td>
                    <td>2024-02-20</td>
                    <td>5</td>
                    <td>Family vacation</td>
                    <td><span className="status pending">Pending</span></td>
                    <td>
                      <button className="btn-action"><i className="fas fa-check"></i></button>
                      <button className="btn-action delete"><i className="fas fa-times"></i></button>
                    </td>
                  </tr>
                  <tr>
                    <td>Jane Smith</td>
                    <td>Sick Leave</td>
                    <td>2024-01-20</td>
                    <td>2024-01-22</td>
                    <td>2</td>
                    <td>Medical emergency</td>
                    <td><span className="status success">Approved</span></td>
                    <td>
                      <button className="btn-action"><i className="fas fa-eye"></i></button>
                    </td>
                  </tr>
                  <tr>
                    <td>Mike Wilson</td>
                    <td>Personal Leave</td>
                    <td>2024-02-01</td>
                    <td>2024-02-02</td>
                    <td>2</td>
                    <td>Personal work</td>
                    <td><span className="status success">Approved</span></td>
                    <td>
                      <button className="btn-action"><i className="fas fa-eye"></i></button>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        );

      case 'teams':
        return (
          <div className="dashboard-content">
            <div className="content-header">
              <h2>Team Management</h2>
              <button className="btn-primary">
                <i className="fas fa-plus"></i>
                Create Team
              </button>
            </div>
            <div className="teams-grid">
              <div className="team-card">
                <div className="team-header">
                  <div className="team-icon">
                    <i className="fas fa-code"></i>
                  </div>
                  <h3>Development Team A</h3>
                  <span className="team-badge">8 Members</span>
                </div>
                <div className="team-details">
                  <p><strong>Team Lead:</strong> John Doe</p>
                  <p><strong>Project:</strong> Core Platform</p>
                  <p><strong>Status:</strong> Active</p>
                </div>
                <div className="team-actions">
                  <button className="btn-action"><i className="fas fa-eye"></i> View</button>
                  <button className="btn-action"><i className="fas fa-edit"></i> Edit</button>
                </div>
              </div>
              <div className="team-card">
                <div className="team-header">
                  <div className="team-icon">
                    <i className="fas fa-laptop-code"></i>
                  </div>
                  <h3>Development Team B</h3>
                  <span className="team-badge">6 Members</span>
                </div>
                <div className="team-details">
                  <p><strong>Team Lead:</strong> Jane Smith</p>
                  <p><strong>Project:</strong> Mobile App</p>
                  <p><strong>Status:</strong> Active</p>
                </div>
                <div className="team-actions">
                  <button className="btn-action"><i className="fas fa-eye"></i> View</button>
                  <button className="btn-action"><i className="fas fa-edit"></i> Edit</button>
                </div>
              </div>
              <div className="team-card">
                <div className="team-header">
                  <div className="team-icon">
                    <i className="fas fa-bug"></i>
                  </div>
                  <h3>Testing Team</h3>
                  <span className="team-badge">5 Members</span>
                </div>
                <div className="team-details">
                  <p><strong>Team Lead:</strong> Mike Wilson</p>
                  <p><strong>Project:</strong> Quality Assurance</p>
                  <p><strong>Status:</strong> Active</p>
                </div>
                <div className="team-actions">
                  <button className="btn-action"><i className="fas fa-eye"></i> View</button>
                  <button className="btn-action"><i className="fas fa-edit"></i> Edit</button>
                </div>
              </div>
              <div className="team-card">
                <div className="team-header">
                  <div className="team-icon">
                    <i className="fas fa-palette"></i>
                  </div>
                  <h3>Design Team</h3>
                  <span className="team-badge">4 Members</span>
                </div>
                <div className="team-details">
                  <p><strong>Team Lead:</strong> Sarah Johnson</p>
                  <p><strong>Project:</strong> UI/UX Design</p>
                  <p><strong>Status:</strong> Active</p>
                </div>
                <div className="team-actions">
                  <button className="btn-action"><i className="fas fa-eye"></i> View</button>
                  <button className="btn-action"><i className="fas fa-edit"></i> Edit</button>
                </div>
              </div>
            </div>
          </div>
        );

      case 'goals':
        return (
          <div className="dashboard-content">
            <div className="content-header">
              <h2>Goals & Targets</h2>
              <button className="btn-primary">
                <i className="fas fa-plus"></i>
                Add Goal
              </button>
            </div>
            <div className="goals-grid">
              <div className="goal-card">
                <div className="goal-header">
                  <h3>Complete Q1 Development Sprint</h3>
                  <span className="goal-badge active">In Progress</span>
                </div>
                <div className="goal-progress">
                  <div className="progress-bar">
                    <div className="progress" style={{ width: '75%' }}></div>
                  </div>
                  <span className="progress-text">75% Complete</span>
                </div>
                <div className="goal-details">
                  <p><strong>Deadline:</strong> March 31, 2024</p>
                  <p><strong>Team:</strong> Development Team A</p>
                  <p><strong>Priority:</strong> High</p>
                </div>
                <div className="goal-actions">
                  <button className="btn-action"><i className="fas fa-eye"></i> View</button>
                  <button className="btn-action"><i className="fas fa-edit"></i> Edit</button>
                </div>
              </div>
              <div className="goal-card">
                <div className="goal-header">
                  <h3>Reduce Bug Count by 50%</h3>
                  <span className="goal-badge active">In Progress</span>
                </div>
                <div className="goal-progress">
                  <div className="progress-bar">
                    <div className="progress" style={{ width: '60%' }}></div>
                  </div>
                  <span className="progress-text">60% Complete</span>
                </div>
                <div className="goal-details">
                  <p><strong>Deadline:</strong> February 28, 2024</p>
                  <p><strong>Team:</strong> Testing Team</p>
                  <p><strong>Priority:</strong> High</p>
                </div>
                <div className="goal-actions">
                  <button className="btn-action"><i className="fas fa-eye"></i> View</button>
                  <button className="btn-action"><i className="fas fa-edit"></i> Edit</button>
                </div>
              </div>
              <div className="goal-card">
                <div className="goal-header">
                  <h3>Complete Team Training Program</h3>
                  <span className="goal-badge success">Completed</span>
                </div>
                <div className="goal-progress">
                  <div className="progress-bar">
                    <div className="progress" style={{ width: '100%' }}></div>
                  </div>
                  <span className="progress-text">100% Complete</span>
                </div>
                <div className="goal-details">
                  <p><strong>Deadline:</strong> January 31, 2024</p>
                  <p><strong>Team:</strong> All Teams</p>
                  <p><strong>Priority:</strong> Medium</p>
                </div>
                <div className="goal-actions">
                  <button className="btn-action"><i className="fas fa-eye"></i> View</button>
                  <button className="btn-action"><i className="fas fa-check"></i> Archive</button>
                </div>
              </div>
              <div className="goal-card">
                <div className="goal-header">
                  <h3>Launch New Product Feature</h3>
                  <span className="goal-badge pending">Not Started</span>
                </div>
                <div className="goal-progress">
                  <div className="progress-bar">
                    <div className="progress" style={{ width: '0%' }}></div>
                  </div>
                  <span className="progress-text">0% Complete</span>
                </div>
                <div className="goal-details">
                  <p><strong>Deadline:</strong> April 30, 2024</p>
                  <p><strong>Team:</strong> Development Team B</p>
                  <p><strong>Priority:</strong> High</p>
                </div>
                <div className="goal-actions">
                  <button className="btn-action"><i className="fas fa-play"></i> Start</button>
                  <button className="btn-action"><i className="fas fa-edit"></i> Edit</button>
                </div>
              </div>
            </div>
          </div>
        );

      case 'performance':
        return (
          <div className="dashboard-content">
            <div className="content-header">
              <h2>Team Performance</h2>
              <button className="btn-primary">
                <i className="fas fa-plus"></i>
                Add Review
              </button>
            </div>
            <div className="data-table">
              <table>
                <thead>
                  <tr>
                    <th>Employee</th>
                    <th>Team</th>
                    <th>Review Period</th>
                    <th>Rating</th>
                    <th>Goals Achieved</th>
                    <th>Skills</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td>John Doe</td>
                    <td>Development Team A</td>
                    <td>Q4 2023</td>
                    <td><div className="rating-stars">★★★★★</div></td>
                    <td>85%</td>
                    <td>Java, React, SQL</td>
                    <td><span className="status success">Completed</span></td>
                    <td>
                      <button className="btn-action"><i className="fas fa-eye"></i></button>
                      <button className="btn-action"><i className="fas fa-edit"></i></button>
                    </td>
                  </tr>
                  <tr>
                    <td>Jane Smith</td>
                    <td>Development Team B</td>
                    <td>Q4 2023</td>
                    <td><div className="rating-stars">★★★★☆</div></td>
                    <td>78%</td>
                    <td>Python, Django, AWS</td>
                    <td><span className="status success">Completed</span></td>
                    <td>
                      <button className="btn-action"><i className="fas fa-eye"></i></button>
                      <button className="btn-action"><i className="fas fa-edit"></i></button>
                    </td>
                  </tr>
                  <tr>
                    <td>Mike Wilson</td>
                    <td>Testing Team</td>
                    <td>Q1 2024</td>
                    <td><div className="rating-stars">★★★☆☆</div></td>
                    <td>65%</td>
                    <td>Selenium, Java, API Testing</td>
                    <td><span className="status pending">In Progress</span></td>
                    <td>
                      <button className="btn-action"><i className="fas fa-eye"></i></button>
                      <button className="btn-action"><i className="fas fa-edit"></i></button>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        );

      case 'reports':
        return (
          <div className="dashboard-content">
            <h2>Department Reports</h2>
            <div className="reports-grid">
              <div className="report-card">
                <div className="report-icon employee">
                  <i className="fas fa-users"></i>
                </div>
                <h3>Team Report</h3>
                <p>Department team overview and statistics</p>
                <button className="btn-action">
                  <i className="fas fa-download"></i> Generate
                </button>
              </div>
              <div className="report-card">
                <div className="report-icon attendance">
                  <i className="fas fa-clock"></i>
                </div>
                <h3>Attendance Report</h3>
                <p>Team attendance analysis and trends</p>
                <button className="btn-action">
                  <i className="fas fa-download"></i> Generate
                </button>
              </div>
              <div className="report-card">
                <div className="report-icon leave">
                  <i className="fas fa-calendar-alt"></i>
                </div>
                <h3>Leave Report</h3>
                <p>Team leave usage and balance</p>
                <button className="btn-action">
                  <i className="fas fa-download"></i> Generate
                </button>
              </div>
              <div className="report-card">
                <div className="report-icon performance">
                  <i className="fas fa-chart-bar"></i>
                </div>
                <h3>Performance Report</h3>
                <p>Team performance reviews and ratings</p>
                <button className="btn-action">
                  <i className="fas fa-download"></i> Generate
                </button>
              </div>
              <div className="report-card">
                <div className="report-icon goals">
                  <i className="fas fa-bullseye"></i>
                </div>
                <h3>Goals Report</h3>
                <p>Goals achievement and progress</p>
                <button className="btn-action">
                  <i className="fas fa-download"></i> Generate
                </button>
              </div>
              <div className="report-card">
                <div className="report-icon teams">
                  <i className="fas fa-users-cog"></i>
                </div>
                <h3>Team Efficiency</h3>
                <p>Team productivity and efficiency metrics</p>
                <button className="btn-action">
                  <i className="fas fa-download"></i> Generate
                </button>
              </div>
            </div>
          </div>
        );

      case 'settings':
        return (
          <div className="dashboard-content">
            <h2>Department Settings</h2>
            <div className="settings-grid">
              <div className="setting-card">
                <h3>Team Configuration</h3>
                <div className="setting-item">
                  <label>Default Working Hours</label>
                  <input type="number" defaultValue="8" />
                </div>
                <div className="setting-item">
                  <label>Team Size Limit</label>
                  <input type="number" defaultValue="30" />
                </div>
                <div className="setting-item">
                  <label>Auto-assign New Members</label>
                  <input type="checkbox" defaultChecked />
                </div>
              </div>
              <div className="setting-card">
                <h3>Goal Settings</h3>
                <div className="setting-item">
                  <label>Default Goal Duration (Days)</label>
                  <input type="number" defaultValue="90" />
                </div>
                <div className="setting-item">
                  <label>Reminder Frequency</label>
                  <select>
                    <option>Daily</option>
                    <option>Weekly</option>
                    <option>Monthly</option>
                  </select>
                </div>
                <div className="setting-item">
                  <label>Auto-archive Completed Goals</label>
                  <input type="checkbox" defaultChecked />
                </div>
              </div>
              <div className="setting-card">
                <h3>Notifications</h3>
                <div className="setting-item">
                  <label>Goal Progress Alerts</label>
                  <input type="checkbox" defaultChecked />
                </div>
                <div className="setting-item">
                  <label>Leave Approval Requests</label>
                  <input type="checkbox" defaultChecked />
                </div>
                <div className="setting-item">
                  <label>Performance Review Reminders</label>
                  <input type="checkbox" defaultChecked />
                </div>
              </div>
            </div>
          </div>
        );

      default:
        return <div className="dashboard-content">Select a tab</div>;
    }
  };

  return (
    <div className="department-manager-dashboard">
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
                <h3>Department</h3>
                {menuItems.filter(item => ['overview', 'employees', 'face-registration', 'attendance', 'leave', 'teams'].includes(item.id)).map((item) => (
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
                {menuItems.filter(item => ['performance', 'settings', 'notifications', 'documents'].includes(item.id)).map((item) => (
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
              <i className="fas fa-user-tie"></i>
            </div>
            <div className="user-details">
              <h4>Department Manager</h4>
              <p>manager@company.com</p>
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
            <span>Department Manager Dashboard</span>
          </div>
          <div className="top-bar-actions">
            <button className="action-btn">
              <i className="fas fa-bell"></i>
            </button>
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

export default DepartmentManagerDashboard;