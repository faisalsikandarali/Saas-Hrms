import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../../context/AuthContext';
import './CEOAnalyticsDashboard.css';

const CEOAnalyticsDashboard = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('overview');
  const [sidebarOpen, setSidebarOpen] = useState(true);

  const allMenuItems = [
    { id: 'overview', icon: 'fas fa-chart-line', label: 'Executive Overview', roles: ['ceo_analytics'] },
    { id: 'workforce', icon: 'fas fa-users', label: 'Workforce Analytics', roles: ['ceo_analytics'] },
    { id: 'attendance', icon: 'fas fa-clock', label: 'Attendance Analytics', roles: ['ceo_analytics'] },
    { id: 'payroll', icon: 'fas fa-money-bill-wave', label: 'Payroll Analytics', roles: ['ceo_analytics'] },
    { id: 'recruitment', icon: 'fas fa-user-plus', label: 'Recruitment Analytics', roles: ['ceo_analytics'] },
    { id: 'department', icon: 'fas fa-building', label: 'Department Performance', roles: ['ceo_analytics'] },
    { id: 'reports', icon: 'fas fa-file-alt', label: 'Executive Reports', link: '/reports', roles: ['super_admin', 'hr_manager', 'payroll_finance', 'ceo_analytics'] },
    { id: 'settings', icon: 'fas fa-cog', label: 'Settings', link: '/settings', roles: ['super_admin', 'hr_manager', 'dept_manager', 'payroll_finance', 'employee', 'ceo_analytics'] },
    { id: 'notifications', icon: 'fas fa-bell', label: 'Notifications', link: '/notifications', roles: ['super_admin', 'hr_manager', 'dept_manager', 'payroll_finance', 'employee', 'ceo_analytics'] },
    { id: 'documents', icon: 'fas fa-folder', label: 'Documents', link: '/documents', roles: ['super_admin', 'hr_manager', 'dept_manager', 'payroll_finance', 'employee', 'ceo_analytics'] },
  ];

  const menuItems = allMenuItems.filter(item => item.roles.includes(user?.role));

  const renderContent = () => {
    switch (activeTab) {
      case 'overview':
        return (
          <div className="dashboard-content">
            <h2>Executive Overview</h2>
            <div className="executive-welcome">
              <div className="welcome-card">
                <div className="welcome-icon">
                  <i className="fas fa-chart-line"></i>
                </div>
                <div className="welcome-info">
                  <h3>Welcome, CEO!</h3>
                  <p>HR Director Analytics Dashboard</p>
                  <span className="badge">Last Updated: Today</span>
                </div>
              </div>
            </div>
            
            <div className="kpi-grid">
              <div className="kpi-card">
                <div className="kpi-header">
                  <h4>Total Workforce</h4>
                  <span className="kpi-trend positive">+12%</span>
                </div>
                <div className="kpi-value">450</div>
                <div className="kpi-sub">Employees</div>
              </div>
              <div className="kpi-card">
                <div className="kpi-header">
                  <h4>Attendance Rate</h4>
                  <span className="kpi-trend positive">+3%</span>
                </div>
                <div className="kpi-value">94.5%</div>
                <div className="kpi-sub">This Month</div>
              </div>
              <div className="kpi-card">
                <div className="kpi-header">
                  <h4>Total Payroll</h4>
                  <span className="kpi-trend positive">+8%</span>
                </div>
                <div className="kpi-value">$1.2M</div>
                <div className="kpi-sub">Monthly</div>
              </div>
              <div className="kpi-card">
                <div className="kpi-header">
                  <h4>Turnover Rate</h4>
                  <span className="kpi-trend negative">+2%</span>
                </div>
                <div className="kpi-value">5.2%</div>
                <div className="kpi-sub">This Quarter</div>
              </div>
              <div className="kpi-card">
                <div className="kpi-header">
                  <h4>Time to Hire</h4>
                  <span className="kpi-trend positive">-15%</span>
                </div>
                <div className="kpi-value">18 days</div>
                <div className="kpi-sub">Average</div>
              </div>
              <div className="kpi-card">
                <div className="kpi-header">
                  <h4>Employee Satisfaction</h4>
                  <span className="kpi-trend positive">+5%</span>
                </div>
                <div className="kpi-value">87%</div>
                <div className="kpi-sub">Survey Score</div>
              </div>
            </div>
            
            <div className="charts-grid">
              <div className="chart-card">
                <h3>Department Workforce Distribution</h3>
                <div className="chart-placeholder">
                  <div className="bar-chart">
                    <div className="bar-group">
                      <div className="bar" style={{ height: '80%', background: '#4285f4' }}></div>
                      <span>IT</span>
                    </div>
                    <div className="bar-group">
                      <div className="bar" style={{ height: '60%', background: '#34a853' }}></div>
                      <span>HR</span>
                    </div>
                    <div className="bar-group">
                      <div className="bar" style={{ height: '70%', background: '#ea4335' }}></div>
                      <span>Finance</span>
                    </div>
                    <div className="bar-group">
                      <div className="bar" style={{ height: '50%', background: '#fbbc05' }}></div>
                      <span>Sales</span>
                    </div>
                    <div className="bar-group">
                      <div className="bar" style={{ height: '65%', background: '#9c27b0' }}></div>
                      <span>Marketing</span>
                    </div>
                  </div>
                </div>
              </div>
              <div className="chart-card">
                <h3>Monthly Payroll Trend</h3>
                <div className="chart-placeholder">
                  <div className="line-chart">
                    <div className="line-point" style={{ bottom: '40%' }}></div>
                    <div className="line-point" style={{ bottom: '45%' }}></div>
                    <div className="line-point" style={{ bottom: '50%' }}></div>
                    <div className="line-point" style={{ bottom: '55%' }}></div>
                    <div className="line-point" style={{ bottom: '60%' }}></div>
                    <div className="line-point" style={{ bottom: '65%' }}></div>
                  </div>
                  <div className="chart-labels">
                    <span>Aug</span>
                    <span>Sep</span>
                    <span>Oct</span>
                    <span>Nov</span>
                    <span>Dec</span>
                    <span>Jan</span>
                  </div>
                </div>
              </div>
            </div>
            
            <div className="insights-section">
              <h3>Key Insights</h3>
              <div className="insights-grid">
                <div className="insight-card positive">
                  <i className="fas fa-arrow-up"></i>
                  <h4>Productivity Up</h4>
                  <p>IT department shows 15% increase in productivity this quarter</p>
                </div>
                <div className="insight-card warning">
                  <i className="fas fa-exclamation-triangle"></i>
                  <h4>Turnover Alert</h4>
                  <p>Sales department turnover increased by 3% - requires attention</p>
                </div>
                <div className="insight-card positive">
                  <i className="fas fa-check-circle"></i>
                  <h4>Recruitment Success</h4>
                  <p>Time to hire reduced by 15% through new recruitment strategy</p>
                </div>
              </div>
            </div>
          </div>
        );

      case 'workforce':
        return (
          <div className="dashboard-content">
            <h2>Workforce Analytics</h2>
            <div className="analytics-grid">
              <div className="analytics-card">
                <h3>Headcount Trend</h3>
                <div className="analytics-value">450</div>
                <div className="analytics-sub">Current Employees</div>
                <div className="analytics-chart">
                  <div className="trend-line positive"></div>
                </div>
              </div>
              <div className="analytics-card">
                <h3>New Hires</h3>
                <div className="analytics-value">25</div>
                <div className="analytics-sub">This Month</div>
                <div className="analytics-chart">
                  <div className="trend-line positive"></div>
                </div>
              </div>
              <div className="analytics-card">
                <h3>Departures</h3>
                <div className="analytics-value">8</div>
                <div className="analytics-sub">This Month</div>
                <div className="analytics-chart">
                  <div className="trend-line negative"></div>
                </div>
              </div>
              <div className="analytics-card">
                <h3>Net Growth</h3>
                <div className="analytics-value">+17</div>
                <div className="analytics-sub">This Month</div>
                <div className="analytics-chart">
                  <div className="trend-line positive"></div>
                </div>
              </div>
            </div>
            
            <div className="data-table">
              <h3>Department Headcount</h3>
              <table>
                <thead>
                  <tr>
                    <th>Department</th>
                    <th>Headcount</th>
                    <th>New Hires</th>
                    <th>Departures</th>
                    <th>Growth</th>
                    <th>Budget Utilization</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td>IT Department</td>
                    <td>120</td>
                    <td>8</td>
                    <td>2</td>
                    <td><span className="trend positive">+6</span></td>
                    <td>92%</td>
                  </tr>
                  <tr>
                    <td>HR Department</td>
                    <td>45</td>
                    <td>3</td>
                    <td>1</td>
                    <td><span className="trend positive">+2</span></td>
                    <td>88%</td>
                  </tr>
                  <tr>
                    <td>Finance Department</td>
                    <td>60</td>
                    <td>5</td>
                    <td>3</td>
                    <td><span className="trend positive">+2</span></td>
                    <td>95%</td>
                  </tr>
                  <tr>
                    <td>Sales Department</td>
                    <td>150</td>
                    <td>6</td>
                    <td>8</td>
                    <td><span className="trend negative">-2</span></td>
                    <td>90%</td>
                  </tr>
                  <tr>
                    <td>Marketing Department</td>
                    <td>75</td>
                    <td>3</td>
                    <td>2</td>
                    <td><span className="trend positive">+1</span></td>
                    <td>85%</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        );

      case 'attendance':
        return (
          <div className="dashboard-content">
            <h2>Attendance Analytics</h2>
            <div className="analytics-grid">
              <div className="analytics-card">
                <h3>Overall Attendance</h3>
                <div className="analytics-value">94.5%</div>
                <div className="analytics-sub">This Month</div>
                <div className="analytics-chart">
                  <div className="trend-line positive"></div>
                </div>
              </div>
              <div className="analytics-card">
                <h3>Absenteeism Rate</h3>
                <div className="analytics-value">5.5%</div>
                <div className="analytics-sub">This Month</div>
                <div className="analytics-chart">
                  <div className="trend-line negative"></div>
                </div>
              </div>
              <div className="analytics-card">
                <h3>Late Arrivals</h3>
                <div className="analytics-value">2.3%</div>
                <div className="analytics-sub">This Month</div>
                <div className="analytics-chart">
                  <div className="trend-line positive"></div>
                </div>
              </div>
              <div className="analytics-card">
                <h3>Overtime Hours</h3>
                <div className="analytics-value">1,250</div>
                <div className="analytics-sub">This Month</div>
                <div className="analytics-chart">
                  <div className="trend-line positive"></div>
                </div>
              </div>
            </div>
            
            <div className="data-table">
              <h3>Department Attendance</h3>
              <table>
                <thead>
                  <tr>
                    <th>Department</th>
                    <th>Attendance Rate</th>
                    <th>Absenteeism</th>
                    <th>Late Arrivals</th>
                    <th>Overtime Hours</th>
                    <th>Trend</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td>IT Department</td>
                    <td>96.2%</td>
                    <td>3.8%</td>
                    <td>1.5%</td>
                    <td>450</td>
                    <td><span className="trend positive">↑</span></td>
                  </tr>
                  <tr>
                    <td>HR Department</td>
                    <td>95.8%</td>
                    <td>4.2%</td>
                    <td>2.0%</td>
                    <td>180</td>
                    <td><span className="trend positive">↑</span></td>
                  </tr>
                  <tr>
                    <td>Finance Department</td>
                    <td>94.5%</td>
                    <td>5.5%</td>
                    <td>2.5%</td>
                    <td>320</td>
                    <td><span className="trend neutral">→</span></td>
                  </tr>
                  <tr>
                    <td>Sales Department</td>
                    <td>92.0%</td>
                    <td>8.0%</td>
                    <td>3.5%</td>
                    <td>200</td>
                    <td><span className="trend negative">↓</span></td>
                  </tr>
                  <tr>
                    <td>Marketing Department</td>
                    <td>93.5%</td>
                    <td>6.5%</td>
                    <td>2.8%</td>
                    <td>100</td>
                    <td><span className="trend positive">↑</span></td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        );

      case 'payroll':
        return (
          <div className="dashboard-content">
            <h2>Payroll Analytics</h2>
            <div className="analytics-grid">
              <div className="analytics-card">
                <h3>Total Payroll</h3>
                <div className="analytics-value">$1.2M</div>
                <div className="analytics-sub">This Month</div>
                <div className="analytics-chart">
                  <div className="trend-line positive"></div>
                </div>
              </div>
              <div className="analytics-card">
                <h3>Average Salary</h3>
                <div className="analytics-value">$2,667</div>
                <div className="analytics-sub">Per Employee</div>
                <div className="analytics-chart">
                  <div className="trend-line positive"></div>
                </div>
              </div>
              <div className="analytics-card">
                <h3>Overtime Cost</h3>
                <div className="analytics-value">$45,000</div>
                <div className="analytics-sub">This Month</div>
                <div className="analytics-chart">
                  <div className="trend-line negative"></div>
                </div>
              </div>
              <div className="analytics-card">
                <h3>Bonus Cost</h3>
                <div className="analytics-value">$75,000</div>
                <div className="analytics-sub">This Month</div>
                <div className="analytics-chart">
                  <div className="trend-line positive"></div>
                </div>
              </div>
            </div>
            
            <div className="data-table">
              <h3>Department Payroll</h3>
              <table>
                <thead>
                  <tr>
                    <th>Department</th>
                    <th>Total Payroll</th>
                    <th>Average Salary</th>
                    <th>Overtime Cost</th>
                    <th>Bonus Cost</th>
                    <th>Budget</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td>IT Department</td>
                    <td>$480,000</td>
                    <td>$4,000</td>
                    <td>$18,000</td>
                    <td>$25,000</td>
                    <td>$500,000</td>
                  </tr>
                  <tr>
                    <td>HR Department</td>
                    <td>$135,000</td>
                    <td>$3,000</td>
                    <td>$6,000</td>
                    <td>$8,000</td>
                    <td>$140,000</td>
                  </tr>
                  <tr>
                    <td>Finance Department</td>
                    <td>$180,000</td>
                    <td>$3,000</td>
                    <td>$12,000</td>
                    <td>$15,000</td>
                    <td>$190,000</td>
                  </tr>
                  <tr>
                    <td>Sales Department</td>
                    <td>$300,000</td>
                    <td>$2,000</td>
                    <td>$6,000</td>
                    <td>$20,000</td>
                    <td>$320,000</td>
                  </tr>
                  <tr>
                    <td>Marketing Department</td>
                    <td>$105,000</td>
                    <td>$1,400</td>
                    <td>$3,000</td>
                    <td>$7,000</td>
                    <td>$110,000</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        );

      case 'recruitment':
        return (
          <div className="dashboard-content">
            <h2>Recruitment Analytics</h2>
            <div className="analytics-grid">
              <div className="analytics-card">
                <h3>Open Positions</h3>
                <div className="analytics-value">35</div>
                <div className="analytics-sub">Active</div>
                <div className="analytics-chart">
                  <div className="trend-line neutral"></div>
                </div>
              </div>
              <div className="analytics-card">
                <h3>Applications</h3>
                <div className="analytics-value">245</div>
                <div className="analytics-sub">This Month</div>
                <div className="analytics-chart">
                  <div className="trend-line positive"></div>
                </div>
              </div>
              <div className="analytics-card">
                <h3>Time to Hire</h3>
                <div className="analytics-value">18 days</div>
                <div className="analytics-sub">Average</div>
                <div className="analytics-chart">
                  <div className="trend-line positive"></div>
                </div>
              </div>
              <div className="analytics-card">
                <h3>Hire Rate</h3>
                <div className="analytics-value">12.2%</div>
                <div className="analytics-sub">Application to Hire</div>
                <div className="analytics-chart">
                  <div className="trend-line positive"></div>
                </div>
              </div>
            </div>
            
            <div className="data-table">
              <h3>Recruitment Pipeline</h3>
              <table>
                <thead>
                  <tr>
                    <th>Position</th>
                    <th>Department</th>
                    <th>Applications</th>
                    <th>Shortlisted</th>
                    <th>Interviewed</th>
                    <th>Offers</th>
                    <th>Hired</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td>Senior Developer</td>
                    <td>IT</td>
                    <td>45</td>
                    <td>12</td>
                    <td>8</td>
                    <td>5</td>
                    <td>3</td>
                    <td><span className="status active">In Progress</span></td>
                  </tr>
                  <tr>
                    <td>HR Manager</td>
                    <td>HR</td>
                    <td>28</td>
                    <td>8</td>
                    <td>5</td>
                    <td>3</td>
                    <td>2</td>
                    <td><span className="status success">Completed</span></td>
                  </tr>
                  <tr>
                    <td>Financial Analyst</td>
                    <td>Finance</td>
                    <td>35</td>
                    <td>10</td>
                    <td>6</td>
                    <td>4</td>
                    <td>2</td>
                    <td><span className="status success">Completed</span></td>
                  </tr>
                  <tr>
                    <td>Sales Executive</td>
                    <td>Sales</td>
                    <td>68</td>
                    <td>15</td>
                    <td>10</td>
                    <td>6</td>
                    <td>4</td>
                    <td><span className="status active">In Progress</span></td>
                  </tr>
                  <tr>
                    <td>Marketing Specialist</td>
                    <td>Marketing</td>
                    <td>42</td>
                    <td>9</td>
                    <td>5</td>
                    <td>3</td>
                    <td>1</td>
                    <td><span className="status active">In Progress</span></td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        );

      case 'department':
        return (
          <div className="dashboard-content">
            <h2>Department Performance</h2>
            <div className="department-grid">
              <div className="department-card">
                <div className="dept-header">
                  <div className="dept-icon it">
                    <i className="fas fa-laptop-code"></i>
                  </div>
                  <h3>IT Department</h3>
                  <span className="dept-score">92</span>
                </div>
                <div className="dept-metrics">
                  <div className="metric">
                    <span>Attendance</span>
                    <strong>96.2%</strong>
                  </div>
                  <div className="metric">
                    <span>Productivity</span>
                    <strong>88%</strong>
                  </div>
                  <div className="metric">
                    <span>Satisfaction</span>
                    <strong>85%</strong>
                  </div>
                  <div className="metric">
                    <span>Retention</span>
                    <strong>92%</strong>
                  </div>
                </div>
                <div className="dept-trend positive">
                  <i className="fas fa-arrow-up"></i>
                  <span>Improving</span>
                </div>
              </div>
              
              <div className="department-card">
                <div className="dept-header">
                  <div className="dept-icon hr">
                    <i className="fas fa-users"></i>
                  </div>
                  <h3>HR Department</h3>
                  <span className="dept-score">88</span>
                </div>
                <div className="dept-metrics">
                  <div className="metric">
                    <span>Attendance</span>
                    <strong>95.8%</strong>
                  </div>
                  <div className="metric">
                    <span>Productivity</span>
                    <strong>82%</strong>
                  </div>
                  <div className="metric">
                    <span>Satisfaction</span>
                    <strong>90%</strong>
                  </div>
                  <div className="metric">
                    <span>Retention</span>
                    <strong>88%</strong>
                  </div>
                </div>
                <div className="dept-trend positive">
                  <i className="fas fa-arrow-up"></i>
                  <span>Improving</span>
                </div>
              </div>
              
              <div className="department-card">
                <div className="dept-header">
                  <div className="dept-icon finance">
                    <i className="fas fa-chart-line"></i>
                  </div>
                  <h3>Finance Department</h3>
                  <span className="dept-score">90</span>
                </div>
                <div className="dept-metrics">
                  <div className="metric">
                    <span>Attendance</span>
                    <strong>94.5%</strong>
                  </div>
                  <div className="metric">
                    <span>Productivity</span>
                    <strong>86%</strong>
                  </div>
                  <div className="metric">
                    <span>Satisfaction</span>
                    <strong>87%</strong>
                  </div>
                  <div className="metric">
                    <span>Retention</span>
                    <strong>90%</strong>
                  </div>
                </div>
                <div className="dept-trend neutral">
                  <i className="fas fa-minus"></i>
                  <span>Stable</span>
                </div>
              </div>
              
              <div className="department-card">
                <div className="dept-header">
                  <div className="dept-icon sales">
                    <i className="fas fa-chart-bar"></i>
                  </div>
                  <h3>Sales Department</h3>
                  <span className="dept-score">78</span>
                </div>
                <div className="dept-metrics">
                  <div className="metric">
                    <span>Attendance</span>
                    <strong>92.0%</strong>
                  </div>
                  <div className="metric">
                    <span>Productivity</span>
                    <strong>75%</strong>
                  </div>
                  <div className="metric">
                    <span>Satisfaction</span>
                    <strong>72%</strong>
                  </div>
                  <div className="metric">
                    <span>Retention</span>
                    <strong>70%</strong>
                  </div>
                </div>
                <div className="dept-trend negative">
                  <i className="fas fa-arrow-down"></i>
                  <span>Needs Attention</span>
                </div>
              </div>
              
              <div className="department-card">
                <div className="dept-header">
                  <div className="dept-icon marketing">
                    <i className="fas fa-bullhorn"></i>
                  </div>
                  <h3>Marketing Department</h3>
                  <span className="dept-score">85</span>
                </div>
                <div className="dept-metrics">
                  <div className="metric">
                    <span>Attendance</span>
                    <strong>93.5%</strong>
                  </div>
                  <div className="metric">
                    <span>Productivity</span>
                    <strong>83%</strong>
                  </div>
                  <div className="metric">
                    <span>Satisfaction</span>
                    <strong>86%</strong>
                  </div>
                  <div className="metric">
                    <span>Retention</span>
                    <strong>85%</strong>
                  </div>
                </div>
                <div className="dept-trend positive">
                  <i className="fas fa-arrow-up"></i>
                  <span>Improving</span>
                </div>
              </div>
            </div>
          </div>
        );

      case 'analytics':
        return (
          <div className="dashboard-content">
            <h2>Advanced Analytics</h2>
            <div className="analytics-options">
              <div className="analytics-option">
                <i className="fas fa-project-diagram"></i>
                <h3>Predictive Analytics</h3>
                <p>AI-powered workforce predictions and forecasting</p>
                <button className="btn-action">View Report</button>
              </div>
              <div className="analytics-option">
                <i className="fas fa-brain"></i>
                <h3>Employee Sentiment</h3>
                <p>Natural language processing of employee feedback</p>
                <button className="btn-action">View Report</button>
              </div>
              <div className="analytics-option">
                <i className="fas fa-network-wired"></i>
                <h3>Talent Network</h3>
                <p>Internal mobility and career path analysis</p>
                <button className="btn-action">View Report</button>
              </div>
              <div className="analytics-option">
                <i className="fas fa-balance-scale"></i>
                <h3>Compensation Analysis</h3>
                <p>Market comparison and equity analysis</p>
                <button className="btn-action">View Report</button>
              </div>
              <div className="analytics-option">
                <i className="fas fa-graduation-cap"></i>
                <h3>Skills Gap Analysis</h3>
                <p>Current vs required skills assessment</p>
                <button className="btn-action">View Report</button>
              </div>
              <div className="analytics-option">
                <i className="fas fa-users-cog"></i>
                <h3>Succession Planning</h3>
                <p>Key role readiness and risk assessment</p>
                <button className="btn-action">View Report</button>
              </div>
            </div>
          </div>
        );

      case 'reports':
        return (
          <div className="dashboard-content">
            <h2>Executive Reports</h2>
            <div className="reports-grid">
              <div className="report-card">
                <div className="report-icon workforce">
                  <i className="fas fa-users"></i>
                </div>
                <h3>Monthly Workforce Report</h3>
                <p>Complete workforce analysis and trends</p>
                <button className="btn-action">
                  <i className="fas fa-download"></i> Download
                </button>
              </div>
              <div className="report-card">
                <div className="report-icon financial">
                  <i className="fas fa-chart-line"></i>
                </div>
                <h3>Financial Summary</h3>
                <p>Payroll and compensation overview</p>
                <button className="btn-action">
                  <i className="fas fa-download"></i> Download
                </button>
              </div>
              <div className="report-card">
                <div className="report-icon performance">
                  <i className="fas fa-trophy"></i>
                </div>
                <h3>Performance Review</h3>
                <p>Department and individual performance</p>
                <button className="btn-action">
                  <i className="fas fa-download"></i> Download
                </button>
              </div>
              <div className="report-card">
                <div className="report-icon recruitment">
                  <i className="fas fa-user-plus"></i>
                </div>
                <h3>Recruitment Analysis</h3>
                <p>Hiring pipeline and time-to-fill metrics</p>
                <button className="btn-action">
                  <i className="fas fa-download"></i> Download
                </button>
              </div>
              <div className="report-card">
                <div className="report-icon retention">
                  <i className="fas fa-heart"></i>
                </div>
                <h3>Retention Report</h3>
                <p>Turnover analysis and retention strategies</p>
                <button className="btn-action">
                  <i className="fas fa-download"></i> Download
                </button>
              </div>
              <div className="report-card">
                <div className="report-icon compliance">
                  <i className="fas fa-shield-alt"></i>
                </div>
                <h3>Compliance Report</h3>
                <p>Legal and regulatory compliance status</p>
                <button className="btn-action">
                  <i className="fas fa-download"></i> Download
                </button>
              </div>
            </div>
          </div>
        );

      case 'settings':
        return (
          <div className="dashboard-content">
            <h2>Dashboard Settings</h2>
            <div className="settings-grid">
              <div className="setting-card">
                <h3>Display Preferences</h3>
                <div className="setting-item">
                  <label>Default Time Range</label>
                  <select>
                    <option>Last 30 Days</option>
                    <option>Last Quarter</option>
                    <option>Last Year</option>
                  </select>
                </div>
                <div className="setting-item">
                  <label>Chart Style</label>
                  <select>
                    <option>Bar Charts</option>
                    <option>Line Charts</option>
                    <option>Pie Charts</option>
                  </select>
                </div>
              </div>
              <div className="setting-card">
                <h3>Alert Settings</h3>
                <div className="setting-item">
                  <label>KPI Threshold Alerts</label>
                  <input type="checkbox" defaultChecked />
                </div>
                <div className="setting-item">
                  <label>Daily Summary Email</label>
                  <input type="checkbox" defaultChecked />
                </div>
                <div className="setting-item">
                  <label>Weekly Executive Report</label>
                  <input type="checkbox" defaultChecked />
                </div>
              </div>
              <div className="setting-card">
                <h3>Data Refresh</h3>
                <div className="setting-item">
                  <label>Auto-refresh Interval</label>
                  <select>
                    <option>Every 5 minutes</option>
                    <option>Every 15 minutes</option>
                    <option>Every 30 minutes</option>
                    <option>Manual</option>
                  </select>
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
    <div className="ceo-analytics-dashboard">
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
                <h3>Executive</h3>
                {menuItems.filter(item => ['overview'].includes(item.id)).map((item) => (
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
                <h3>Analytics</h3>
                {menuItems.filter(item => ['workforce', 'attendance', 'payroll', 'recruitment', 'department'].includes(item.id)).map((item) => (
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
              <i className="fas fa-crown"></i>
            </div>
            <div className="user-details">
              <h4>CEO / HR Director</h4>
              <p>ceo@company.com</p>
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
            <span>CEO / HR Director Analytics Dashboard</span>
          </div>
          <div className="top-bar-actions">
            <button className="action-btn">
              <i className="fas fa-sync-alt"></i>
            </button>
            <button className="action-btn">
              <i className="fas fa-download"></i>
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

export default CEOAnalyticsDashboard;