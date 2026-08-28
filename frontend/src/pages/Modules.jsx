import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import './Modules.css';

const Modules = () => {
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 50);
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const toggleMobileMenu = () => {
    setMobileMenuOpen(!mobileMenuOpen);
  };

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
      id: 2,
      icon: 'fa-user-plus',
      title: 'Recruitment & Talent Acquisition',
      color: '#34a853',
      features: [
        'Job vacancy management',
        'Job posting',
        'Candidate registration',
        'CV/resume management',
        'Candidate profiles',
        'Candidate screening',
        'Interview scheduling',
        'Interview management',
        'Candidate evaluation',
        'Recruitment pipeline',
        'Candidate selection/rejection',
        'Hiring status tracking',
        'Recruitment reports',
        'Recruitment analytics'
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
      id: 8,
      icon: 'fa-graduation-cap',
      title: 'Training & Development',
      color: '#795548',
      features: [
        'Course management',
        'Training program management',
        'Training schedules',
        'Employee enrollment',
        'Training attendance',
        'Skill assessment',
        'Skill gap identification',
        'Learning paths',
        'Certification tracking',
        'Training history',
        'Employee development plans',
        'Training reports',
        'Training analytics'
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
        'View training programs',
        'Access personal documents',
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
        'Recruitment analytics',
        'Performance analytics',
        'Training analytics',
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
      title: 'AI & Intelligent HR',
      color: '#e91e63',
      badge: 'AI-Powered',
      features: [
        'AI-based workforce analytics',
        'Employee attrition prediction',
        'Attendance anomaly detection',
        'Recruitment analytics',
        'Candidate ranking assistance',
        'Workforce trend prediction',
        'Predictive HR analytics',
        'AI-generated HR insights',
        'Data-driven HR recommendations'
      ]
    }
  ];

  return (
    <div className="modules-page">
      {/* Navigation */}
      <nav className={`navbar ${scrolled ? 'scrolled' : ''}`}>
        <div className="container">
          <div className="nav-brand">
            <Link to="/" className="logo">
              <i className="fas fa-users-cog"></i>
              <span>HRMS</span>
            </Link>
          </div>
          <ul className={`nav-menu ${mobileMenuOpen ? 'open' : ''}`}>
            <li><Link to="/" className={location.pathname === '/' ? 'active' : ''}>Home</Link></li>
            <li><Link to="/modules" className={location.pathname === '/modules' ? 'active' : ''}>Modules</Link></li>
            <li><Link to="/about" className={location.pathname === '/about' ? 'active' : ''}>About</Link></li>
            <li><Link to="/contact" className="btn-demo-mobile">Request Demo</Link></li>
            <li><Link to="/login" className="btn-login-mobile">Login</Link></li>
          </ul>
          <div className="nav-buttons">
            <Link to="/login" className="btn-login">Login</Link>
            <Link to="/contact" className="btn-demo">Request Demo</Link>
          </div>
          <button
            className="mobile-menu-toggle"
            onClick={toggleMobileMenu}
          >
            <i className={`fas ${mobileMenuOpen ? 'fa-times' : 'fa-bars'}`}></i>
          </button>
        </div>
      </nav>

      {/* Header Section */}
      <section className="modules-header">
        <div className="container">
          <h1>HRMS Modules</h1>
          <p>Comprehensive modules for complete HR management</p>
          <div className="header-stats">
            <div className="stat">
              <span className="stat-number">13</span>
              <span className="stat-label">Modules</span>
            </div>
            <div className="stat">
              <span className="stat-number">150+</span>
              <span className="stat-label">Features</span>
            </div>
            <div className="stat">
              <span className="stat-number">AI</span>
              <span className="stat-label">Powered</span>
            </div>
          </div>
        </div>
      </section>

      {/* Modules Grid */}
      <section className="modules-content">
        <div className="container">
          <div className="modules-grid">
            {modules.map((module) => (
              <div key={module.id} className="module-card" style={{ '--module-color': module.color }}>
                {module.badge && (
                  <div className="module-badge">
                    <i className="fas fa-sparkles"></i>
                    <span>{module.badge}</span>
                  </div>
                )}
                <div className="module-icon">
                  <i className={`fas ${module.icon}`}></i>
                </div>
                <h3>{module.title}</h3>
                <div className="module-features">
                  <span className="feature-count">{module.features.length} Features</span>
                  <ul className="feature-list">
                    {module.features.map((feature, index) => (
                      <li key={index}>
                        <i className="fas fa-check-circle"></i>
                        {feature}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="modules-cta">
        <div className="container">
          <div className="cta-content">
            <h2>Ready to Explore Our Modules?</h2>
            <p>Request a demo to see our comprehensive HRMS solution in action</p>
            <Link to="/contact" className="btn-cta">Request Demo</Link>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Modules;