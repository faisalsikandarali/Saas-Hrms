import React from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../components/Navbar';
import './Features.css';

const Features = () => {
  const coreModules = [
    {
      id: 1,
      icon: 'fa-users',
      title: 'Employee Management',
      description: 'Complete employee lifecycle management from hiring to retirement with comprehensive digital profiles and tracking.',
      popular: true,
      subFeatures: [
        'Digital employee profiles with complete information',
        'Document management and storage',
        'Employment history and job changes',
        'Organizational chart visualization',
        'Employee directory and search',
        'Contact information management',
        'Emergency contact details',
        'Work anniversary tracking'
      ]
    },
    {
      id: 2,
      icon: 'fa-user-plus',
      title: 'Recruitment & Onboarding',
      description: 'Streamlined hiring process from job posting to onboarding with automated workflows and candidate tracking.',
      popular: false,
      subFeatures: [
        'Job posting and career portal',
        'Application tracking system (ATS)',
        'Resume parsing and screening',
        'Interview scheduling and feedback',
        'Offer letter generation',
        'Background check integration',
        'Onboarding checklists',
        'New hire orientation tracking'
      ]
    },
    {
      id: 3,
      icon: 'fa-face-smile',
      title: 'Face Recognition & Attendance',
      description: 'Advanced AI-powered face recognition for secure, contactless attendance tracking with real-time verification.',
      popular: true,
      subFeatures: [
        'Contactless face recognition check-in/out',
        'Anti-spoofing technology for security',
        'Real-time attendance verification',
        'Self-service face registration',
        'Liveness detection',
        'Attendance anomaly alerts',
        'Multiple device support',
        'Offline mode capability'
      ]
    },
    {
      id: 4,
      icon: 'fa-money-bill-wave',
      title: 'Payroll Management',
      description: 'Automated payroll processing with tax calculations, salary disbursement, and full compliance with labor laws.',
      popular: false,
      subFeatures: [
        'Automated salary calculations',
        'Tax deductions and compliance',
        'Direct deposit and bank transfers',
        'Payslip generation and distribution',
        'Overtime and bonus calculations',
        'Expense reimbursement tracking',
        'Payroll history and reports',
        'Multi-currency support'
      ]
    },
    {
      id: 5,
      icon: 'fa-calendar-check',
      title: 'Leave Management',
      description: 'Comprehensive leave management with automated balance tracking, approval workflows, and policy enforcement.',
      popular: false,
      subFeatures: [
        'Online leave applications',
        'Automatic balance calculation',
        'Multi-level approval workflows',
        'Leave policy enforcement',
        'Holiday calendar management',
        'Leave encashment tracking',
        'Compensatory off management',
        'Leave forecast and planning'
      ]
    },
    {
      id: 6,
      icon: 'fa-chart-line',
      title: 'Performance & Training',
      description: 'Complete performance management system with goal setting, reviews, and training program administration.',
      popular: false,
      subFeatures: [
        'Goal setting and tracking',
        'Performance review cycles',
        '360-degree feedback system',
        'KPI and OKR management',
        'Training course management',
        'Skill assessment tools',
        'Certification tracking',
        'Learning path recommendations'
      ]
    },
    {
      id: 7,
      icon: 'fa-folder-open',
      title: 'Documents & Self-Service',
      description: 'Centralized document management with employee self-service portal for easy access and management.',
      popular: false,
      subFeatures: [
        'Document repository and storage',
        'Digital document signing',
        'Employee self-service portal',
        'Profile update requests',
        'Document request workflows',
        'Policy document access',
        'Contract management',
        'Compliance document tracking'
      ]
    },
    {
      id: 8,
      icon: 'fa-chart-bar',
      title: 'HR Analytics & Reporting',
      description: 'Powerful analytics and reporting tools with customizable dashboards for data-driven HR decisions.',
      popular: true,
      subFeatures: [
        'Customizable dashboards',
        'Real-time HR metrics',
        'Workforce analytics',
        'Turnover analysis',
        'Diversity and inclusion reports',
        'Compliance reporting',
        'Export to multiple formats',
        'Scheduled report generation'
      ]
    }
  ];

  const advancedFeatures = [
    {
      id: 9,
      icon: 'fa-shield-halved',
      title: 'Role-Based Access Control',
      description: 'Granular access control system with role-based permissions to ensure data security and proper authorization.',
      popular: false,
      subFeatures: [
        'Custom role creation',
        'Permission-based access',
        'Department-level restrictions',
        'Field-level security',
        'Audit trail for access',
        'Temporary access grants',
        'Multi-factor authentication',
        'Session management'
      ]
    },
    {
      id: 10,
      icon: 'fa-bell',
      title: 'Notifications & Announcements',
      description: 'Real-time notification system for important updates, announcements, and automated alerts.',
      popular: false,
      subFeatures: [
        'In-app notifications',
        'Email and SMS alerts',
        'Push notifications',
        'Announcement broadcasts',
        'Birthday and anniversary reminders',
        'Leave approval notifications',
        'Document expiry alerts',
        'Custom notification rules'
      ]
    },
    {
      id: 11,
      icon: 'fa-building',
      title: 'Multi-Branch Management',
      description: 'Manage multiple branches and locations from a single centralized platform with hierarchical control.',
      popular: false,
      subFeatures: [
        'Centralized branch management',
        'Location-based access',
        'Branch-specific policies',
        'Inter-branch transfers',
        'Consolidated reporting',
        'Branch hierarchy',
        'Location tracking',
        'Regional management'
      ]
    },
    {
      id: 12,
      icon: 'fa-lock',
      title: 'Security & Audit Logs',
      description: 'Enterprise-grade security with comprehensive audit logging for compliance and monitoring.',
      popular: false,
      subFeatures: [
        'Activity audit logs',
        'User action tracking',
        'Data change history',
        'Security event monitoring',
        'Compliance reporting',
        'Data encryption',
        'Secure authentication',
        'Session timeout management'
      ]
    },
    {
      id: 13,
      icon: 'fa-brain',
      title: 'AI-Powered HR Analytics',
      description: 'Leverage artificial intelligence for advanced HR insights, predictions, and intelligent recommendations.',
      popular: true,
      subFeatures: [
        'Employee sentiment analysis',
        'Attrition risk prediction',
        'Performance trend analysis',
        'Skill gap identification',
        'Smart recommendations',
        'Pattern recognition',
        'Anomaly detection',
        'Natural language queries'
      ]
    },
    {
      id: 14,
      icon: 'fa-chart-area',
      title: 'Predictive Workforce Analytics',
      description: 'Advanced predictive analytics for workforce planning, demand forecasting, and strategic HR decisions.',
      popular: false,
      subFeatures: [
        'Workforce demand forecasting',
        'Hiring need predictions',
        'Budget planning insights',
        'Succession planning',
        'Workforce optimization',
        'Cost projection',
        'Scenario modeling',
        'Strategic recommendations'
      ]
    }
  ];

  return (
    <div className="features-page">
      <Navbar />
      
      {/* Header Section */}
      <section className="features-header">
        <div className="container">
          <h1>Comprehensive HR Features</h1>
          <p>Everything you need to manage your workforce efficiently and effectively</p>
        </div>
      </section>

      {/* Core Modules Section */}
      <section className="features-section">
        <div className="container">
          <div className="section-header">
            <h2>Core Modules</h2>
            <p>Essential HR management features for your organization</p>
          </div>
          <div className="features-grid">
            {coreModules.map((feature) => (
              <div key={feature.id} className={`feature-card ${feature.popular ? 'featured' : ''}`}>
                {feature.popular && (
                  <div className="feature-badge">
                    <i className="fas fa-star"></i>
                    <span>Popular</span>
                  </div>
                )}
                <div className="feature-icon">
                  <i className={`fas ${feature.icon}`}></i>
                </div>
                <h3>{feature.title}</h3>
                <p className="feature-description">{feature.description}</p>
                <div className="sub-features">
                  <h4>Key Features:</h4>
                  <ul className="feature-list">
                    {feature.subFeatures.map((item, index) => (
                      <li key={index}>
                        <i className="fas fa-check-circle"></i>
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Advanced Features Section */}
      <section className="features-section advanced">
        <div className="container">
          <div className="section-header">
            <h2>Advanced Features</h2>
            <p>Enterprise-grade capabilities for larger organizations</p>
          </div>
          <div className="features-grid">
            {advancedFeatures.map((feature) => (
              <div key={feature.id} className={`feature-card ${feature.popular ? 'featured' : ''}`}>
                {feature.popular && (
                  <div className="feature-badge">
                    <i className="fas fa-star"></i>
                    <span>AI-Powered</span>
                  </div>
                )}
                <div className="feature-icon">
                  <i className={`fas ${feature.icon}`}></i>
                </div>
                <h3>{feature.title}</h3>
                <p className="feature-description">{feature.description}</p>
                <div className="sub-features">
                  <h4>Key Features:</h4>
                  <ul className="feature-list">
                    {feature.subFeatures.map((item, index) => (
                      <li key={index}>
                        <i className="fas fa-check-circle"></i>
                        {item}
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
      <section className="features-cta">
        <div className="container">
          <div className="cta-content">
            <h2>Ready to Transform Your HR Operations?</h2>
            <p>Join 500+ companies already using our HRMS platform</p>
            <div className="cta-buttons">
              <Link to="/register" className="btn-cta primary">Start Free Trial</Link>
              <Link to="/modules" className="btn-cta secondary">View Modules</Link>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="footer">
        <div className="container">
          <div className="footer-content">
            <p>&copy; 2024 HRMS. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Features;