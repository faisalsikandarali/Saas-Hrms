import React from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../components/Navbar';
import { useTheme } from '../context/ThemeContext';
import './Modules.css';

const Modules = () => {
  const { isDark } = useTheme();

  const modules = [
    {
      id: 1,
      icon: 'fa-users',
      title: 'Employee Management',
      color: '#4285f4',
      features: [
        'Complete employee profiles',
        'Personal information',
        'Contact information',
        'Employment history',
        'Employee ID management',
        'Department assignment',
        'Designation management',
        'Branch assignment',
        'Skills management',
        'Certifications',
        'Emergency contacts',
        'Employee status',
        'Employee lifecycle tracking',
        'Employee document storage'
      ]
    },
    {
      id: 3,
      icon: 'fa-rocket',
      title: 'Employee Onboarding',
      color: '#fbbc04',
      features: [
        'New employee onboarding',
        'Digital onboarding checklist',
        'Document submission',
        'Document verification',
        'Department assignment',
        'Role assignment',
        'Team assignment',
        'Onboarding progress tracking',
        'Welcome notifications',
        'Joining formalities',
        'Onboarding history'
      ]
    },
    {
      id: 4,
      icon: 'fa-clock',
      title: 'Time & Attendance',
      color: '#ea4335',
      features: [
        'Daily attendance',
        'Check-in / Check-out',
        'Biometric integration',
        'Face recognition',
        'Real-time verification',
        'Anti-spoofing',
        'GPS tracking',
        'Geofencing',
        'Shift management',
        'Late arrival tracking',
        'Early departure tracking',
        'Overtime tracking',
        'Attendance correction requests',
        'Attendance history',
        'Attendance reports',
        'Real-time attendance monitoring'
      ]
    },
    {
      id: 5,
      icon: 'fa-calendar-alt',
      title: 'Leave Management',
      color: '#9c27b0',
      features: [
        'Leave types',
        'Leave policies',
        'Leave application',
        'Online leave requests',
        'Leave approval/rejection',
        'Multi-level approval',
        'Leave balance',
        'Automatic balance calculation',
        'Holiday calendar',
        'Leave history',
        'Department-wise leave monitoring',
        'Leave reports',
        'Leave notifications'
      ]
    },
    {
      id: 6,
      icon: 'fa-money-bill-wave',
      title: 'Payroll Management',
      color: '#00bcd4',
      features: [
        'Employee salary management',
        'Salary calculation',
        'Basic salary',
        'Allowances',
        'Overtime calculation',
        'Bonuses',
        'Incentives',
        'Deductions',
        'Tax calculation',
        'Statutory deductions',
        'Attendance-to-payroll integration',
        'Leave-to-payroll integration',
        'Monthly payroll processing',
        'Payslip generation',
        'Payslip download',
        'Payroll reports',
        'Payroll expense analytics'
      ]
    },
    {
      id: 7,
      icon: 'fa-chart-line',
      title: 'Performance Management',
      color: '#ff5722',
      features: [
        'Employee goals',
        'Goal setting',
        'KPI management',
        'Performance reviews',
        'Performance appraisal',
        'Manager evaluation',
        'Employee self-evaluation',
        '360-degree feedback',
        'Performance ratings',
        'Performance history',
        'Department performance',
        'Productivity tracking',
        'Performance reports',
        'Performance analytics'
      ]
    },
    {
      id: 9,
      icon: 'fa-user-circle',
      title: 'Employee Self-Service',
      color: '#607d8b',
      features: [
        'Employee dashboard',
        'View/update profile',
        'View attendance',
        'Attendance history',
        'Apply for leave',
        'View leave balance',
        'View leave status',
        'View/download payslips',
        'View performance',
        'View goals/KPIs',
        'Company announcements',
        'Notifications'
      ]
    },
    {
      id: 10,
      icon: 'fa-folder-open',
      title: 'Document Management',
      color: '#3f51b5',
      features: [
        'Employee documents',
        'Contracts',
        'Certificates',
        'HR documents',
        'Document upload',
        'Document download',
        'Document categorization',
        'Document search',
        'Secure document access',
        'Document expiry tracking',
        'Expiry reminders',
        'Document history',
        'Document verification'
      ]
    },
    {
      id: 11,
      icon: 'fa-chart-bar',
      title: 'Analytics & Reporting',
      color: '#009688',
      features: [
        'HR dashboard',
        'Workforce analytics',
        'Employee demographics',
        'Attendance analytics',
        'Leave analytics',
        'Payroll analytics',
        'Performance analytics',
        'Overtime & attendance telemetry',
        'Department analytics',
        'Branch analytics',
        'Employee turnover analysis',
        'Workforce trends',
        'Real-time KPIs',
        'Interactive charts',
        'Custom dashboards',
        'Automated reports',
        'Report export'
      ]
    },
    {
      id: 12,
      icon: 'fa-shield-alt',
      title: 'Administration, Organization & Security',
      color: '#9e9e9e',
      features: [
        'Organization management',
        'Multi-branch management',
        'Department management',
        'Team management',
        'Designation management',
        'User management',
        'Role management',
        'Permission management',
        'Role-based access control',
        'Super Admin controls',
        'HR Manager controls',
        'Department Manager controls',
        'Finance/Payroll controls',
        'Employee access',
        'System settings',
        'Authentication',
        'Authorization',
        'Activity logs',
        'Audit trails',
        'Security monitoring'
      ]
    },
    {
      id: 13,
      icon: 'fa-brain',
      title: 'EVIA-X Intelligent AI Copilot',
      color: '#6366f1',
      badge: 'AI-Powered',
      features: [
        'EVIA-X Natural Language HR Copilot',
        'Contactless AI Biometric Recognition',
        'Smart Dual-Rate Overtime Engine (1.5x / 2.0x)',
        'Attendance Anomaly & Lateness Detection',
        'Workforce Attrition Risk Forecasting',
        'Automated Executive HR Insights',
        'Zero-Credential Data Security Protection'
      ]
    }
  ];

  return (
    <div className={`modules-page ${isDark ? 'modules-dark' : 'modules-light'}`}>
      {/* Navigation */}
      <Navbar />

      {/* Hero Section */}
      <section className="modules-hero">
        <div className="container">
          <h1>Enterprise HRMS Modules</h1>
          <p>Comprehensive, modular solutions powering modern workforce operations</p>
        </div>
      </section>

      {/* Modules Grid */}
      <section className="modules-section">
        <div className="container">
          <div className="modules-grid">
            {modules.map((module) => (
              <div key={module.id} className="module-card">
                <div className="module-card-header">
                  <div className="module-icon-wrapper" style={{ background: module.color }}>
                    <i className={`fas ${module.icon}`}></i>
                  </div>
                  <h3>{module.title}</h3>
                </div>
                <div className="module-body">
                  <ul className="module-feature-list">
                    {module.features.slice(0, 6).map((feature, index) => (
                      <li key={index}>
                        <i className="fas fa-check-circle"></i>
                        <span>{feature}</span>
                      </li>
                    ))}
                  </ul>
                  <div className="module-footer">
                    <span className="module-tag">{module.features.length} Features Included</span>
                    <span className="status-badge">
                      <span className="dot"></span>
                      Active Module
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="modules-cta">
        <div className="container">
          <div className="cta-box">
            <h2>Ready to Transform Your HR Infrastructure?</h2>
            <p>Request a personalized demo to see our intelligent HRMS platform live</p>
            <Link to="/contact" className="btn-cta-module">
              <i className="fas fa-paper-plane"></i>
              Request Free Demo
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Modules;