import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../../context/AuthContext';
import './PayrollFinanceDashboard.css';

const PayrollFinanceDashboard = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('overview');
  const [sidebarOpen, setSidebarOpen] = useState(true);

  const allMenuItems = [
    { id: 'overview', icon: 'fas fa-chart-line', label: 'Overview', roles: ['payroll_finance'] },
    { id: 'payroll', icon: 'fas fa-money-bill-wave', label: 'Payroll Management', link: '/payroll', roles: ['super_admin', 'hr_manager', 'payroll_finance'] },
    { id: 'reports', icon: 'fas fa-file-alt', label: 'Reports', link: '/reports', roles: ['super_admin', 'hr_manager', 'payroll_finance', 'ceo_analytics'] },
    { id: 'settings', icon: 'fas fa-cog', label: 'Settings', link: '/settings', roles: ['super_admin', 'hr_manager', 'dept_manager', 'payroll_finance', 'employee', 'ceo_analytics'] },
    { id: 'notifications', icon: 'fas fa-bell', label: 'Notifications', link: '/notifications', roles: ['super_admin', 'hr_manager', 'dept_manager', 'payroll_finance', 'employee', 'ceo_analytics'] },
    { id: 'documents', icon: 'fas fa-folder', label: 'Documents', link: '/documents', roles: ['super_admin', 'hr_manager', 'dept_manager', 'payroll_finance', 'employee', 'ceo_analytics'] },
  ];

  const menuItems = allMenuItems.filter(item => item.roles.includes(user?.role));

  const stats = [
    { icon: 'fas fa-money-bill-wave', label: 'Total Payroll', value: '$125,000', color: '#4285f4' },
    { icon: 'fas fa-users', label: 'Employees Paid', value: '45', color: '#34a853' },
    { icon: 'fas fa-clock', label: 'Overtime Hours', value: '320', color: '#ea4335' },
    { icon: 'fas fa-chart-bar', label: 'Avg Salary', value: '$2,777', color: '#fbbc05' },
  ];

  const renderContent = () => {
    switch (activeTab) {
      case 'overview':
        return (
          <div className="dashboard-content">
            <h2>Payroll & Finance Dashboard</h2>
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
            
            <div className="payroll-summary">
              <h3>Payroll Summary</h3>
              <div className="summary-cards">
                <div className="summary-card">
                  <h4>Base Salary</h4>
                  <p>$100,000</p>
                  <span className="trend positive">+5% from last month</span>
                </div>
                <div className="summary-card">
                  <h4>Overtime Pay</h4>
                  <p>$12,000</p>
                  <span className="trend positive">+8% from last month</span>
                </div>
                <div className="summary-card">
                  <h4>Bonuses</h4>
                  <p>$8,000</p>
                  <span className="trend positive">+12% from last month</span>
                </div>
                <div className="summary-card">
                  <h4>Deductions</h4>
                  <p>-$15,000</p>
                  <span className="trend negative">+3% from last month</span>
                </div>
                <div className="summary-card">
                  <h4>Taxes</h4>
                  <p>-$20,000</p>
                  <span className="trend negative">+2% from last month</span>
                </div>
                <div className="summary-card total">
                  <h4>Net Payroll</h4>
                  <p>$85,000</p>
                  <span className="trend positive">+6% from last month</span>
                </div>
              </div>
            </div>
            
            <div className="recent-activities">
              <h3>Recent Activities</h3>
              <div className="activity-list">
                <div className="activity-item">
                  <div className="activity-icon success">
                    <i className="fas fa-check-circle"></i>
                  </div>
                  <div className="activity-details">
                    <p>Payroll processed for January 2024</p>
                    <span>2 hours ago</span>
                  </div>
                </div>
                <div className="activity-item">
                  <div className="activity-icon warning">
                    <i className="fas fa-gift"></i>
                  </div>
                  <div className="activity-details">
                    <p>Performance bonus approved for IT department</p>
                    <span>5 hours ago</span>
                  </div>
                </div>
                <div className="activity-item">
                  <div className="activity-icon info">
                    <i className="fas fa-file-invoice-dollar"></i>
                  </div>
                  <div className="activity-details">
                    <p>Payslips generated for all employees</p>
                    <span>1 day ago</span>
                  </div>
                </div>
              </div>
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
                    <th>Employee</th>
                    <th>Department</th>
                    <th>Position</th>
                    <th>Base Salary</th>
                    <th>Hourly Rate</th>
                    <th>Pay Frequency</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td>John Doe</td>
                    <td>IT Department</td>
                    <td>Senior Developer</td>
                    <td>$5,000</td>
                    <td>$31.25</td>
                    <td>Monthly</td>
                    <td><span className="status active">Active</span></td>
                    <td>
                      <button className="btn-action"><i className="fas fa-eye"></i></button>
                      <button className="btn-action"><i className="fas fa-edit"></i></button>
                      <button className="btn-action delete"><i className="fas fa-trash"></i></button>
                    </td>
                  </tr>
                  <tr>
                    <td>Jane Smith</td>
                    <td>HR Department</td>
                    <td>HR Manager</td>
                    <td>$4,500</td>
                    <td>$28.13</td>
                    <td>Monthly</td>
                    <td><span className="status active">Active</span></td>
                    <td>
                      <button className="btn-action"><i className="fas fa-eye"></i></button>
                      <button className="btn-action"><i className="fas fa-edit"></i></button>
                      <button className="btn-action delete"><i className="fas fa-trash"></i></button>
                    </td>
                  </tr>
                  <tr>
                    <td>Mike Wilson</td>
                    <td>Finance Department</td>
                    <td>Financial Analyst</td>
                    <td>$4,200</td>
                    <td>$26.25</td>
                    <td>Monthly</td>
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

      case 'overtime':
        return (
          <div className="dashboard-content">
            <div className="content-header">
              <h2>Overtime Management</h2>
              <button className="btn-primary">
                <i className="fas fa-plus"></i>
                Add Overtime
              </button>
            </div>
            <div className="data-table">
              <table>
                <thead>
                  <tr>
                    <th>Employee</th>
                    <th>Department</th>
                    <th>Date</th>
                    <th>Hours</th>
                    <th>Rate</th>
                    <th>Amount</th>
                    <th>Reason</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td>John Doe</td>
                    <td>IT Department</td>
                    <td>2024-01-15</td>
                    <td>8</td>
                    <td>$46.88</td>
                    <td>$375.00</td>
                    <td>Project deadline</td>
                    <td><span className="status success">Approved</span></td>
                    <td>
                      <button className="btn-action"><i className="fas fa-eye"></i></button>
                      <button className="btn-action"><i className="fas fa-edit"></i></button>
                    </td>
                  </tr>
                  <tr>
                    <td>Jane Smith</td>
                    <td>HR Department</td>
                    <td>2024-01-18</td>
                    <td>5</td>
                    <td>$42.19</td>
                    <td>$210.95</td>
                    <td>Recruitment drive</td>
                    <td><span className="status success">Approved</span></td>
                    <td>
                      <button className="btn-action"><i className="fas fa-eye"></i></button>
                      <button className="btn-action"><i className="fas fa-edit"></i></button>
                    </td>
                  </tr>
                  <tr>
                    <td>Mike Wilson</td>
                    <td>Finance Department</td>
                    <td>2024-01-20</td>
                    <td>6</td>
                    <td>$39.38</td>
                    <td>$236.25</td>
                    <td>Quarterly closing</td>
                    <td><span className="status pending">Pending</span></td>
                    <td>
                      <button className="btn-action"><i className="fas fa-check"></i></button>
                      <button className="btn-action delete"><i className="fas fa-times"></i></button>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        );

      case 'deductions':
        return (
          <div className="dashboard-content">
            <div className="content-header">
              <h2>Deductions Management</h2>
              <button className="btn-primary">
                <i className="fas fa-plus"></i>
                Add Deduction
              </button>
            </div>
            <div className="data-table">
              <table>
                <thead>
                  <tr>
                    <th>Employee</th>
                    <th>Deduction Type</th>
                    <th>Amount</th>
                    <th>Percentage</th>
                    <th>Frequency</th>
                    <th>Start Date</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td>John Doe</td>
                    <td>Health Insurance</td>
                    <td>$200</td>
                    <td>4%</td>
                    <td>Monthly</td>
                    <td>2023-01-01</td>
                    <td><span className="status active">Active</span></td>
                    <td>
                      <button className="btn-action"><i className="fas fa-eye"></i></button>
                      <button className="btn-action"><i className="fas fa-edit"></i></button>
                      <button className="btn-action delete"><i className="fas fa-trash"></i></button>
                    </td>
                  </tr>
                  <tr>
                    <td>Jane Smith</td>
                    <td>401k Contribution</td>
                    <td>$225</td>
                    <td>5%</td>
                    <td>Monthly</td>
                    <td>2023-06-01</td>
                    <td><span className="status active">Active</span></td>
                    <td>
                      <button className="btn-action"><i className="fas fa-eye"></i></button>
                      <button className="btn-action"><i className="fas fa-edit"></i></button>
                      <button className="btn-action delete"><i className="fas fa-trash"></i></button>
                    </td>
                  </tr>
                  <tr>
                    <td>Mike Wilson</td>
                    <td>Loan Repayment</td>
                    <td>$150</td>
                    <td>3.6%</td>
                    <td>Monthly</td>
                    <td>2023-03-01</td>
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

      case 'taxes':
        return (
          <div className="dashboard-content">
            <div className="content-header">
              <h2>Tax Management</h2>
              <button className="btn-primary">
                <i className="fas fa-plus"></i>
                Add Tax Rule
              </button>
            </div>
            <div className="data-table">
              <table>
                <thead>
                  <tr>
                    <th>Employee</th>
                    <th>Tax Type</th>
                    <th>Tax Bracket</th>
                    <th>Amount</th>
                    <th>Percentage</th>
                    <th>Frequency</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td>John Doe</td>
                    <td>Federal Income Tax</td>
                    <td>22%</td>
                    <td>$1,100</td>
                    <td>22%</td>
                    <td>Monthly</td>
                    <td><span className="status active">Active</span></td>
                    <td>
                      <button className="btn-action"><i className="fas fa-eye"></i></button>
                      <button className="btn-action"><i className="fas fa-edit"></i></button>
                    </td>
                  </tr>
                  <tr>
                    <td>Jane Smith</td>
                    <td>Federal Income Tax</td>
                    <td>24%</td>
                    <td>$1,080</td>
                    <td>24%</td>
                    <td>Monthly</td>
                    <td><span className="status active">Active</span></td>
                    <td>
                      <button className="btn-action"><i className="fas fa-eye"></i></button>
                      <button className="btn-action"><i className="fas fa-edit"></i></button>
                    </td>
                  </tr>
                  <tr>
                    <td>Mike Wilson</td>
                    <td>Federal Income Tax</td>
                    <td>22%</td>
                    <td>$924</td>
                    <td>22%</td>
                    <td>Monthly</td>
                    <td><span className="status active">Active</span></td>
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

      case 'bonuses':
        return (
          <div className="dashboard-content">
            <div className="content-header">
              <h2>Bonus Management</h2>
              <button className="btn-primary">
                <i className="fas fa-plus"></i>
                Add Bonus
              </button>
            </div>
            <div className="data-table">
              <table>
                <thead>
                  <tr>
                    <th>Employee</th>
                    <th>Bonus Type</th>
                    <th>Amount</th>
                    <th>Percentage</th>
                    <th>Reason</th>
                    <th>Date</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td>John Doe</td>
                    <td>Performance Bonus</td>
                    <td>$500</td>
                    <td>10%</td>
                    <td>Excellent performance Q4</td>
                    <td>2024-01-15</td>
                    <td><span className="status success">Approved</span></td>
                    <td>
                      <button className="btn-action"><i className="fas fa-eye"></i></button>
                      <button className="btn-action"><i className="fas fa-edit"></i></button>
                    </td>
                  </tr>
                  <tr>
                    <td>Jane Smith</td>
                    <td>Referral Bonus</td>
                    <td>$1,000</td>
                    <td>22%</td>
                    <td>Successful candidate hire</td>
                    <td>2024-01-18</td>
                    <td><span className="status success">Approved</span></td>
                    <td>
                      <button className="btn-action"><i className="fas fa-eye"></i></button>
                      <button className="btn-action"><i className="fas fa-edit"></i></button>
                    </td>
                  </tr>
                  <tr>
                    <td>Mike Wilson</td>
                    <td>Year-End Bonus</td>
                    <td>$840</td>
                    <td>20%</td>
                    <td>Annual performance</td>
                    <td>2024-01-20</td>
                    <td><span className="status pending">Pending</span></td>
                    <td>
                      <button className="btn-action"><i className="fas fa-check"></i></button>
                      <button className="btn-action delete"><i className="fas fa-times"></i></button>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        );

      case 'payslips':
        return (
          <div className="dashboard-content">
            <div className="content-header">
              <h2>Payslips</h2>
              <div className="filter-actions">
                <select className="filter-select">
                  <option>All Employees</option>
                  <option>IT Department</option>
                  <option>HR Department</option>
                  <option>Finance Department</option>
                </select>
                <select className="filter-select">
                  <option>January 2024</option>
                  <option>December 2023</option>
                  <option>November 2023</option>
                </select>
                <button className="btn-primary">
                  <i className="fas fa-download"></i>
                  Generate All
                </button>
              </div>
            </div>
            <div className="payslips-grid">
              <div className="payslip-card">
                <div className="payslip-header">
                  <div className="payslip-icon">
                    <i className="fas fa-file-invoice-dollar"></i>
                  </div>
                  <h3>John Doe</h3>
                  <span className="payslip-badge">January 2024</span>
                </div>
                <div className="payslip-details">
                  <div className="payslip-row">
                    <span>Base Salary:</span>
                    <strong>$5,000.00</strong>
                  </div>
                  <div className="payslip-row">
                    <span>Overtime:</span>
                    <strong>$375.00</strong>
                  </div>
                  <div className="payslip-row">
                    <span>Bonus:</span>
                    <strong>$500.00</strong>
                  </div>
                  <div className="payslip-row deduction">
                    <span>Deductions:</span>
                    <strong>-$350.00</strong>
                  </div>
                  <div className="payslip-row deduction">
                    <span>Taxes:</span>
                    <strong>-$1,100.00</strong>
                  </div>
                  <div className="payslip-row total">
                    <span>Net Pay:</span>
                    <strong>$4,425.00</strong>
                  </div>
                </div>
                <div className="payslip-actions">
                  <button className="btn-action"><i className="fas fa-eye"></i> View</button>
                  <button className="btn-action"><i className="fas fa-download"></i> Download</button>
                  <button className="btn-action"><i className="fas fa-envelope"></i> Email</button>
                </div>
              </div>
              <div className="payslip-card">
                <div className="payslip-header">
                  <div className="payslip-icon">
                    <i className="fas fa-file-invoice-dollar"></i>
                  </div>
                  <h3>Jane Smith</h3>
                  <span className="payslip-badge">January 2024</span>
                </div>
                <div className="payslip-details">
                  <div className="payslip-row">
                    <span>Base Salary:</span>
                    <strong>$4,500.00</strong>
                  </div>
                  <div className="payslip-row">
                    <span>Overtime:</span>
                    <strong>$210.95</strong>
                  </div>
                  <div className="payslip-row">
                    <span>Bonus:</span>
                    <strong>$1,000.00</strong>
                  </div>
                  <div className="payslip-row deduction">
                    <span>Deductions:</span>
                    <strong>-$375.00</strong>
                  </div>
                  <div className="payslip-row deduction">
                    <span>Taxes:</span>
                    <strong>-$1,080.00</strong>
                  </div>
                  <div className="payslip-row total">
                    <span>Net Pay:</span>
                    <strong>$4,255.95</strong>
                  </div>
                </div>
                <div className="payslip-actions">
                  <button className="btn-action"><i className="fas fa-eye"></i> View</button>
                  <button className="btn-action"><i className="fas fa-download"></i> Download</button>
                  <button className="btn-action"><i className="fas fa-envelope"></i> Email</button>
                </div>
              </div>
              <div className="payslip-card">
                <div className="payslip-header">
                  <div className="payslip-icon">
                    <i className="fas fa-file-invoice-dollar"></i>
                  </div>
                  <h3>Mike Wilson</h3>
                  <span className="payslip-badge">January 2024</span>
                </div>
                <div className="payslip-details">
                  <div className="payslip-row">
                    <span>Base Salary:</span>
                    <strong>$4,200.00</strong>
                  </div>
                  <div className="payslip-row">
                    <span>Overtime:</span>
                    <strong>$0.00</strong>
                  </div>
                  <div className="payslip-row">
                    <span>Bonus:</span>
                    <strong>$0.00</strong>
                  </div>
                  <div className="payslip-row deduction">
                    <span>Deductions:</span>
                    <strong>-$350.00</strong>
                  </div>
                  <div className="payslip-row deduction">
                    <span>Taxes:</span>
                    <strong>-$924.00</strong>
                  </div>
                  <div className="payslip-row total">
                    <span>Net Pay:</span>
                    <strong>$2,926.00</strong>
                  </div>
                </div>
                <div className="payslip-actions">
                  <button className="btn-action"><i className="fas fa-eye"></i> View</button>
                  <button className="btn-action"><i className="fas fa-download"></i> Download</button>
                  <button className="btn-action"><i className="fas fa-envelope"></i> Email</button>
                </div>
              </div>
            </div>
          </div>
        );

      case 'reports':
        return (
          <div className="dashboard-content">
            <h2>Payroll Reports</h2>
            <div className="reports-grid">
              <div className="report-card">
                <div className="report-icon salary">
                  <i className="fas fa-money-bill-wave"></i>
                </div>
                <h3>Salary Report</h3>
                <p>Complete salary breakdown and trends</p>
                <button className="btn-action">
                  <i className="fas fa-download"></i> Generate
                </button>
              </div>
              <div className="report-card">
                <div className="report-icon overtime">
                  <i className="fas fa-clock"></i>
                </div>
                <h3>Overtime Report</h3>
                <p>Overtime hours and payments analysis</p>
                <button className="btn-action">
                  <i className="fas fa-download"></i> Generate
                </button>
              </div>
              <div className="report-card">
                <div className="report-icon deductions">
                  <i className="fas fa-minus-circle"></i>
                </div>
                <h3>Deductions Report</h3>
                <p>All deductions and contributions</p>
                <button className="btn-action">
                  <i className="fas fa-download"></i> Generate
                </button>
              </div>
              <div className="report-card">
                <div className="report-icon taxes">
                  <i className="fas fa-receipt"></i>
                </div>
                <h3>Tax Report</h3>
                <p>Tax compliance and payments</p>
                <button className="btn-action">
                  <i className="fas fa-download"></i> Generate
                </button>
              </div>
              <div className="report-card">
                <div className="report-icon bonuses">
                  <i className="fas fa-gift"></i>
                </div>
                <h3>Bonus Report</h3>
                <p>Bonus distribution and analysis</p>
                <button className="btn-action">
                  <i className="fas fa-download"></i> Generate
                </button>
              </div>
              <div className="report-card">
                <div className="report-icon payslips">
                  <i className="fas fa-file-invoice-dollar"></i>
                </div>
                <h3>Payslip Summary</h3>
                <p>Monthly payslip summary</p>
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
            <h2>Payroll Settings</h2>
            <div className="settings-grid">
              <div className="setting-card">
                <h3>Salary Configuration</h3>
                <div className="setting-item">
                  <label>Default Pay Frequency</label>
                  <select>
                    <option>Monthly</option>
                    <option>Bi-Weekly</option>
                    <option>Weekly</option>
                  </select>
                </div>
                <div className="setting-item">
                  <label>Standard Working Hours/Week</label>
                  <input type="number" defaultValue="40" />
                </div>
                <div className="setting-item">
                  <label>Overtime Rate Multiplier</label>
                  <input type="number" defaultValue="1.5" step="0.1" />
                </div>
              </div>
              <div className="setting-card">
                <h3>Tax Configuration</h3>
                <div className="setting-item">
                  <label>Default Tax Bracket</label>
                  <select>
                    <option>22%</option>
                    <option>24%</option>
                    <option>32%</option>
                  </select>
                </div>
                <div className="setting-item">
                  <label>State Tax Rate (%)</label>
                  <input type="number" defaultValue="5" />
                </div>
                <div className="setting-item">
                  <label>Auto-calculate Taxes</label>
                  <input type="checkbox" defaultChecked />
                </div>
              </div>
              <div className="setting-card">
                <h3>Notifications</h3>
                <div className="setting-item">
                  <label>Payslip Generation Alert</label>
                  <input type="checkbox" defaultChecked />
                </div>
                <div className="setting-item">
                  <label>Tax Filing Reminders</label>
                  <input type="checkbox" defaultChecked />
                </div>
                <div className="setting-item">
                  <label>Bonus Approval Alerts</label>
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
    <div className="payroll-finance-dashboard">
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
                <h3>Payroll Operations</h3>
                {menuItems.filter(item => ['overview', 'payroll', 'reports'].includes(item.id)).map((item) => (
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
                {menuItems.filter(item => ['settings', 'notifications', 'documents'].includes(item.id)).map((item) => (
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
              <i className="fas fa-calculator"></i>
            </div>
            <div className="user-details">
              <h4>Finance Manager</h4>
              <p>finance@company.com</p>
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
            <span>Payroll & Finance Dashboard</span>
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

export default PayrollFinanceDashboard;