import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import './Landing.css';

const Landing = () => {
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

  const [stats, setStats] = useState({
    companies: 0,
    employees: 0,
    uptime: 0,
    rating: 0
  });

  useEffect(() => {
    // Animate counters
    const animateCounter = (target, duration, callback) => {
      let start = 0;
      const increment = target / (duration / 16);
      
      const timer = setInterval(() => {
        start += increment;
        if (start >= target) {
          callback(target);
          clearInterval(timer);
        } else {
          callback(Math.floor(start));
        }
      }, 16);
    };

    // Start animations when component mounts
    setTimeout(() => {
      animateCounter(500, 2000, (val) => setStats(prev => ({ ...prev, companies: val })));
      animateCounter(10000, 2000, (val) => setStats(prev => ({ ...prev, employees: val })));
      animateCounter(99, 2000, (val) => setStats(prev => ({ ...prev, uptime: val })));
      animateCounter(4.9, 2000, (val) => setStats(prev => ({ ...prev, rating: val })));
    }, 500);
  }, []);

  const [currentSlide, setCurrentSlide] = useState(0);
  const [autoSlide, setAutoSlide] = useState(true);

  // Slider functions
  const nextSlide = () => {
    setCurrentSlide((prev) => (prev + 1) % 3);
  };

  const prevSlide = () => {
    setCurrentSlide((prev) => (prev - 1 + 3) % 3);
  };

  const goToSlide = (index) => {
    setCurrentSlide(index);
  };

  // Auto-slide effect
  useEffect(() => {
    if (!autoSlide) return;

    const interval = setInterval(() => {
      nextSlide();
    }, 5000);

    return () => clearInterval(interval);
  }, [autoSlide, currentSlide]);

  return (
    <div className="landing-page">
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

      {/* Hero Section */}
      <section className="hero" id="home">
        <div className="hero-slider">
          <div className="slider-container">
            <div className="slider-wrapper" style={{ transform: `translateX(-${currentSlide * 100}%)` }}>
              <div className="slide">
                <img src="/img/1.png" alt="HRMS Dashboard" />
                <div className="slide-caption">
                  <div className="slide-badge">
                    <i className="fas fa-users"></i>
                    <span>Employee Management</span>
                  </div>
                  <h3>Streamline Your Workforce</h3>
                  <p>Complete employee lifecycle management from hiring to retirement. Manage profiles, documents, and employment history in one powerful platform.</p>
                  <div className="slide-stats">
                    <div className="slide-stat">
                      <span className="stat-number">500+</span>
                      <span className="stat-label">Companies</span>
                    </div>
                    <div className="slide-stat">
                      <span className="stat-number">10,000+</span>
                      <span className="stat-label">Employees</span>
                    </div>
                  </div>
                  <div className="slide-stars">
                    <i className="fas fa-star"></i>
                    <i className="fas fa-star"></i>
                    <i className="fas fa-star"></i>
                    <i className="fas fa-star"></i>
                    <i className="fas fa-star-half-alt"></i>
                    <span>4.9/5 Rating</span>
                  </div>
                  <Link to="/contact" className="slide-cta">
                    <i className="fas fa-arrow-right"></i>
                    Request Demo
                  </Link>
                </div>
              </div>
              <div className="slide">
                <img src="/img/4.png" alt="Attendance Tracking" />
                <div className="slide-caption">
                  <div className="slide-badge">
                    <i className="fas fa-fingerprint"></i>
                    <span>Smart Attendance</span>
                  </div>
                  <h3>Revolutionize Time Tracking</h3>
                  <p>Advanced face recognition technology for contactless attendance. Eliminate buddy punching and ensure accurate time tracking with AI-powered verification.</p>
                  <div className="slide-stats">
                    <div className="slide-stat">
                      <span className="stat-number">98%</span>
                      <span className="stat-label">Accuracy</span>
                    </div>
                    <div className="slide-stat">
                      <span className="stat-number">0s</span>
                      <span className="stat-label">Check-in Time</span>
                    </div>
                  </div>
                  <div className="slide-stars">
                    <i className="fas fa-star"></i>
                    <i className="fas fa-star"></i>
                    <i className="fas fa-star"></i>
                    <i className="fas fa-star"></i>
                    <i className="fas fa-star"></i>
                    <span>5.0/5 Rating</span>
                  </div>
                  <Link to="/contact" className="slide-cta">
                    <i className="fas fa-arrow-right"></i>
                    Request Demo
                  </Link>
                </div>
              </div>
              <div className="slide">
                <img src="/img/screen.png" alt="Analytics Dashboard" />
                <div className="slide-caption">
                  <div className="slide-badge">
                    <i className="fas fa-chart-line"></i>
                    <span>Analytics Dashboard</span>
                  </div>
                  <h3>Data-Driven HR Decisions</h3>
                  <p>Comprehensive analytics and reporting tools for real-time insights. Track KPIs, monitor trends, and make informed decisions with powerful dashboards.</p>
                  <div className="slide-stats">
                    <div className="slide-stat">
                      <span className="stat-number">50+</span>
                      <span className="stat-label">Reports</span>
                    </div>
                    <div className="slide-stat">
                      <span className="stat-number">24/7</span>
                      <span className="stat-label">Monitoring</span>
                    </div>
                  </div>
                  <div className="slide-stars">
                    <i className="fas fa-star"></i>
                    <i className="fas fa-star"></i>
                    <i className="fas fa-star"></i>
                    <i className="fas fa-star"></i>
                    <i className="fas fa-star-half-alt"></i>
                    <span>4.8/5 Rating</span>
                  </div>
                  <Link to="/contact" className="slide-cta">
                    <i className="fas fa-arrow-right"></i>
                    Request Demo
                  </Link>
                </div>
              </div>
            </div>
            <button className="slider-arrow prev" onClick={prevSlide}>
              <i className="fas fa-chevron-left"></i>
            </button>
            <button className="slider-arrow next" onClick={nextSlide}>
              <i className="fas fa-chevron-right"></i>
            </button>
            <div className="slider-dots">
              {[0, 1, 2].map((index) => (
                <button
                  key={index}
                  className={`dot ${currentSlide === index ? 'active' : ''}`}
                  onClick={() => goToSlide(index)}
                ></button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Statistics Section */}
      <section className="stats">
        <div className="container">
          <div className="stats-grid">
            <div className="stat-item">
              <div className="stat-icon">
                <i className="fas fa-building"></i>
              </div>
              <div className="stat-content">
                <h3>{stats.companies}+</h3>
                <p>Companies</p>
              </div>
            </div>
            <div className="stat-item">
              <div className="stat-icon">
                <i className="fas fa-user-tie"></i>
              </div>
              <div className="stat-content">
                <h3>{stats.employees.toLocaleString()}+</h3>
                <p>Employees Managed</p>
              </div>
            </div>
            <div className="stat-item">
              <div className="stat-icon">
                <i className="fas fa-clock"></i>
              </div>
              <div className="stat-content">
                <h3>{stats.uptime}%</h3>
                <p>System Uptime</p>
              </div>
            </div>
            <div className="stat-item">
              <div className="stat-icon">
                <i className="fas fa-star"></i>
              </div>
              <div className="stat-content">
                <h3>{stats.rating}/5</h3>
                <p>Customer Rating</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="features" id="features">
        <div className="container">
          <div className="section-header">
            <h2>Powerful HR Features</h2>
            <p>Everything you need to manage your workforce efficiently and effectively</p>
          </div>
          <div className="features-grid">
            <div className="feature-card">
              <div className="feature-icon">
                <i className="fas fa-user-plus"></i>
              </div>
              <h3>Employee Management</h3>
              <p>Complete employee lifecycle management from hiring to retirement with detailed profiles, document management, and employment history tracking.</p>
              <ul className="feature-list">
                <li><i className="fas fa-check"></i> Digital employee profiles</li>
                <li><i className="fas fa-check"></i> Document management</li>
                <li><i className="fas fa-check"></i> Employment history</li>
              </ul>
            </div>
            <div className="feature-card featured">
              <div className="feature-badge">
                <i className="fas fa-star"></i>
                <span>Popular</span>
              </div>
              <div className="feature-icon">
                <i className="fas fa-fingerprint"></i>
              </div>
              <h3>Face Recognition Attendance</h3>
              <p>Advanced face recognition technology for secure and contactless attendance tracking. Eliminate buddy punching and ensure accurate attendance records.</p>
              <ul className="feature-list">
                <li><i className="fas fa-check"></i> Contactless check-in</li>
                <li><i className="fas fa-check"></i> Anti-spoofing technology</li>
                <li><i className="fas fa-check"></i> Real-time verification</li>
              </ul>
            </div>
            <div className="feature-card">
              <div className="feature-icon">
                <i className="fas fa-calendar-alt"></i>
              </div>
              <h3>Smart Attendance System</h3>
              <p>Automated attendance tracking with real-time monitoring, detailed reports, and seamless integration with payroll systems.</p>
              <ul className="feature-list">
                <li><i className="fas fa-check"></i> Real-time monitoring</li>
                <li><i className="fas fa-check"></i> Automated reporting</li>
                <li><i className="fas fa-check"></i> GPS & geofencing</li>
              </ul>
            </div>
            <div className="feature-card">
              <div className="feature-icon">
                <i className="fas fa-money-bill-wave"></i>
              </div>
              <h3>Payroll Management</h3>
              <p>Automated payroll processing with tax calculations, salary disbursement, and compliance with local labor laws.</p>
              <ul className="feature-list">
                <li><i className="fas fa-check"></i> Automated calculations</li>
                <li><i className="fas fa-check"></i> Tax compliance</li>
                <li><i className="fas fa-check"></i> Direct deposit support</li>
              </ul>
            </div>
            <div className="feature-card">
              <div className="feature-icon">
                <i className="fas fa-plane-departure"></i>
              </div>
              <h3>Leave Management</h3>
              <p>Streamlined leave application and approval process with leave balance tracking, holiday calendars, and policy enforcement.</p>
              <ul className="feature-list">
                <li><i className="fas fa-check"></i> Online applications</li>
                <li><i className="fas fa-check"></i> Auto-balance calculation</li>
                <li><i className="fas fa-check"></i> Policy enforcement</li>
              </ul>
            </div>
            <div className="feature-card">
              <div className="feature-icon">
                <i className="fas fa-chart-pie"></i>
              </div>
              <h3>Advanced Analytics</h3>
              <p>Comprehensive analytics and reporting tools for data-driven HR decisions with customizable dashboards and real-time insights.</p>
              <ul className="feature-list">
                <li><i className="fas fa-check"></i> Custom dashboards</li>
                <li><i className="fas fa-check"></i> Real-time insights</li>
                <li><i className="fas fa-check"></i> Predictive analytics</li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Modules Section */}
      <section className="modules" id="modules">
        <div className="container">
          <div className="section-header">
            <div className="section-icon" style={{
              width: '80px',
              height: '80px',
              background: 'linear-gradient(135deg, #4285f4 0%, #34a853 100%)',
              borderRadius: '20px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto 20px',
              boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)',
              color: 'white'
            }}>
              <i className="fas fa-layer-group" style={{ fontSize: '36px', color: 'white' }}></i>
            </div>
            <h2>Comprehensive HR Modules</h2>
            <p>All-in-one solution for modern human resource management</p>
          </div>
          <div className="modules-grid">
            <div className="module-card">
              <div className="module-header">
                <div className="module-icon">
                  <i className="fas fa-users"></i>
                </div>
                <h3>Employee Database</h3>
              </div>
              <p class="module-description">Centralized employee information management with complete profiles and document storage.</p>
              <ul className="module-features">
                <li><i className="fas fa-check"></i> Complete employee profiles</li>
                <li><i className="fas fa-check"></i> Document management</li>
                <li><i className="fas fa-check"></i> Employment history</li>
                <li><i className="fas fa-check"></i> Skills & certifications</li>
              </ul>
            </div>
            <div className="module-card">
              <div className="module-header">
                <div className="module-icon">
                  <i className="fas fa-fingerprint"></i>
                </div>
                <h3>Time & Attendance</h3>
              </div>
              <p class="module-description">Advanced attendance tracking with biometric and face recognition integration.</p>
              <ul className="module-features">
                <li><i className="fas fa-check"></i> Biometric integration</li>
                <li><i className="fas fa-check"></i> Face recognition</li>
                <li><i className="fas fa-check"></i> Shift management</li>
                <li><i className="fas fa-check"></i> Overtime tracking</li>
              </ul>
            </div>
            <div className="module-card">
              <div className="module-header">
                <div className="module-icon">
                  <i className="fas fa-money-bill-wave"></i>
                </div>
                <h3>Payroll System</h3>
              </div>
              <p class="module-description">Automated payroll processing with tax compliance and direct deposit support.</p>
              <ul className="module-features">
                <li><i className="fas fa-check"></i> Salary calculation</li>
                <li><i className="fas fa-check"></i> Tax management</li>
                <li><i className="fas fa-check"></i> Direct deposit</li>
                <li><i className="fas fa-check"></i> Payslip generation</li>
              </ul>
            </div>
            <div className="module-card">
              <div className="module-header">
                <div className="module-icon">
                  <i className="fas fa-calendar-alt"></i>
                </div>
                <h3>Leave Management</h3>
              </div>
              <p class="module-description">Streamlined leave application and approval process with policy enforcement.</p>
              <ul className="module-features">
                <li><i className="fas fa-check"></i> Leave types & policies</li>
                <li><i className="fas fa-check"></i> Online applications</li>
                <li><i className="fas fa-check"></i> Approval workflow</li>
                <li><i className="fas fa-check"></i> Balance tracking</li>
              </ul>
            </div>
            <div className="module-card">
              <div className="module-header">
                <div className="module-icon">
                  <i className="fas fa-chart-line"></i>
                </div>
                <h3>Performance</h3>
              </div>
              <p class="module-description">Comprehensive performance management with 360-degree feedback and KPI tracking.</p>
              <ul className="module-features">
                <li><i className="fas fa-check"></i> Goal setting</li>
                <li><i className="fas fa-check"></i> Performance reviews</li>
                <li><i className="fas fa-check"></i> 360-degree feedback</li>
                <li><i className="fas fa-check"></i> KPI tracking</li>
              </ul>
            </div>
            <div className="module-card">
              <div class="module-header">
                <div className="module-icon">
                  <i className="fas fa-graduation-cap"></i>
                </div>
                <h3>Training & Development</h3>
              </div>
              <p class="module-description">Employee development platform with skill assessment and learning paths.</p>
              <ul className="module-features">
                <li><i className="fas fa-check"></i> Course management</li>
                <li><i className="fas fa-check"></i> Skill assessment</li>
                <li><i className="fas fa-check"></i> Certification tracking</li>
                <li><i className="fas fa-check"></i> Learning paths</li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section className="how-it-works" id="how-it-works">
        <div className="container">
          <div className="section-header">
            <h2>How It Works</h2>
            <p>Get started in minutes with our simple 4-step process</p>
          </div>
          <div className="steps-grid">
            <div className="step-card">
              <div className="step-number">1</div>
              <div className="step-icon">
                <i className="fas fa-user-plus"></i>
              </div>
              <h3>Register Your Account</h3>
              <p>Sign up with your company details and set up your HRMS account in minutes.</p>
            </div>
            <div className="step-card">
              <div className="step-number">2</div>
              <div className="step-icon">
                <i className="fas fa-cogs"></i>
              </div>
              <h3>Configure Your System</h3>
              <p>Customize settings, add company policies, and set up organizational structure.</p>
            </div>
            <div className="step-card">
              <div className="step-number">3</div>
              <div className="step-icon">
                <i className="fas fa-users"></i>
              </div>
              <h3>Add Your Employees</h3>
              <p>Import employee data or add manually with face recognition registration.</p>
            </div>
            <div className="step-card">
              <div className="step-number">4</div>
              <div className="step-icon">
                <i className="fas fa-rocket"></i>
              </div>
              <h3>Start Managing</h3>
              <p>Begin tracking attendance, managing payroll, and analyzing HR data.</p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="cta">
        <div className="container">
          <div className="cta-content">
            <div className="cta-badge">
              <i className="fas fa-bolt"></i>
              <span>Limited Time Offer</span>
            </div>
            <h2>Ready to Transform Your HR Operations?</h2>
            <p>Join 500+ companies already using our HRMS platform. Request a demo today to see how our platform can streamline your HR operations.</p>
            <div className="cta-buttons">
              <Link to="/contact" className="btn-cta">
                <i className="fas fa-rocket"></i>
                Request Demo
              </Link>
              <button onClick={() => scrollToSection('features')} className="btn-cta-secondary">
                <i className="fas fa-play-circle"></i>
                Watch Demo
              </button>
            </div>
            <div className="cta-features">
              <div className="cta-feature">
                <i className="fas fa-check-circle"></i>
                <span>No credit card required</span>
              </div>
              <div className="cta-feature">
                <i className="fas fa-check-circle"></i>
                <span>14-day free trial</span>
              </div>
              <div className="cta-feature">
                <i className="fas fa-check-circle"></i>
                <span>Cancel anytime</span>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Landing;