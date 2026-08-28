import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import './About.css';

const About = () => {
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

  const teamMembers = [
    {
      name: 'Faisal Ali',
      role: 'Team Leader',
      description: 'Leading the project development, implementing core features including Face Recognition System, Backend Architecture, and Project Planning.',
      image: '/images/faisal.jpg',
      responsibilities: ['Face Recognition System', 'Backend Development', 'Project Planning', 'System Architecture'],
      social: {
        github: 'https://github.com/faisalali',
        linkedin: 'https://linkedin.com/in/faisalali',
        email: 'faisal@example.com'
      }
    },
    {
      name: 'Qaswar Abbas',
      role: 'Frontend Developer',
      description: 'Crafting beautiful and intuitive user interfaces, implementing responsive designs, and ensuring seamless user experience across all platforms.',
      image: '/images/qaswar.jpg',
      responsibilities: ['Frontend Development', 'UI/UX Design', 'Responsive Layouts', 'User Experience'],
      social: {
        github: 'https://github.com/qaswarabbas',
        linkedin: 'https://linkedin.com/in/qaswarabbas',
        email: 'qaswar@example.com'
      }
    },
    {
      name: 'Muzmail Abbas',
      role: 'QA & Documentation',
      description: 'Ensuring system quality through comprehensive testing, maintaining detailed documentation, and establishing project standards and rules.',
      image: '/images/muzmail.jpg',
      responsibilities: ['Quality Assurance', 'Documentation', 'Testing Standards', 'Project Rules'],
      social: {
        github: 'https://github.com/muzmailabbas',
        linkedin: 'https://linkedin.com/in/muzmailabbas',
        email: 'muzmail@example.com'
      }
    }
  ];

  const features = [
    {
      icon: 'fa-brain',
      title: 'AI-Powered Face Recognition',
      description: 'Advanced biometric authentication using cutting-edge face recognition technology for secure attendance tracking.'
    },
    {
      icon: 'fa-database',
      title: 'Robust Backend',
      description: 'Scalable and secure backend infrastructure built with modern technologies to handle complex HR operations.'
    },
    {
      icon: 'fa-mobile-alt',
      title: 'Responsive Design',
      description: 'Beautiful and intuitive user interface that works seamlessly across all devices and screen sizes.'
    },
    {
      icon: 'fa-shield-alt',
      title: 'Secure & Reliable',
      description: 'Enterprise-grade security measures to protect sensitive employee data and ensure system reliability.'
    }
  ];

  const techStack = [
    { name: 'React', icon: 'fa-react' },
    { name: 'Node.js', icon: 'fa-node-js' },
    { name: 'MongoDB', icon: 'fa-database' },
    { name: 'Python', icon: 'fa-python' },
    { name: 'Face Recognition', icon: 'fa-camera' },
    { name: 'Express', icon: 'fa-server' }
  ];

  return (
    <div className="about-page">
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
      <section className="about-hero">
        <div className="container">
          <div className="hero-content">
            <h1>About Our HRMS Project</h1>
            <p className="hero-subtitle">A Final Year Project by Faisal Ali, Qaswar Abbas, and Muzmail Abbas</p>
            <p className="hero-description">
              Building the future of Human Resource Management with cutting-edge technology and innovative solutions. 
              Our project aims to revolutionize how organizations manage their workforce through automation, 
              artificial intelligence, and user-friendly interfaces.
            </p>
            <div className="hero-buttons">
              <Link to="/modules" className="btn-primary">View Modules</Link>
              <Link to="/about" className="btn-secondary">Learn More</Link>
            </div>
          </div>
        </div>
      </section>

      {/* Project Overview */}
      <section className="project-overview">
        <div className="container">
          <div className="section-header">
            <h2>Project Overview</h2>
            <p>Transforming HR Management with Innovation</p>
          </div>
          <div className="overview-content">
            <div className="overview-text">
              <h3>Our Mission</h3>
              <p>
                We are dedicated to creating a comprehensive Human Resource Management System that simplifies 
                and automates HR processes for organizations of all sizes. Our system integrates advanced 
                technologies like face recognition, real-time analytics, and intuitive dashboards to provide 
                a seamless experience for both HR professionals and employees.
              </p>
              <h3>Our Vision</h3>
              <p>
                To become the leading HRMS solution in the market by continuously innovating and adapting 
                to the evolving needs of modern workplaces. We envision a future where HR processes are 
                automated, data-driven, and accessible to everyone.
              </p>
            </div>
            <div className="overview-stats">
              <div className="stat-card">
                <div className="stat-number">13</div>
                <div className="stat-label">Total Modules</div>
              </div>
              <div className="stat-card">
                <div className="stat-number">150+</div>
                <div className="stat-label">Features</div>
              </div>
              <div className="stat-card">
                <div className="stat-number">3</div>
                <div className="stat-label">Team Members</div>
              </div>
              <div className="stat-card">
                <div className="stat-number">2024</div>
                <div className="stat-label">Project Year</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Team Section */}
      <section className="team-section">
        <div className="container">
          <div className="section-header">
            <h2>Meet Our Team</h2>
            <p>The Minds Behind This Project</p>
          </div>
          <div className="team-grid">
            {teamMembers.map((member, index) => (
              <div key={index} className="team-card">
                <div className="team-image">
                  <div className="image-placeholder">
                    <i className="fas fa-user"></i>
                  </div>
                  <div className="image-overlay">
                    <div className="social-links">
                      <a href={member.social.github} target="_blank" rel="noopener noreferrer">
                        <i className="fab fa-github"></i>
                      </a>
                      <a href={member.social.linkedin} target="_blank" rel="noopener noreferrer">
                        <i className="fab fa-linkedin"></i>
                      </a>
                      <a href={`mailto:${member.social.email}`}>
                        <i className="fas fa-envelope"></i>
                      </a>
                    </div>
                  </div>
                </div>
                <div className="team-info">
                  <h3>{member.name}</h3>
                  <p className="team-role">{member.role}</p>
                  <p className="team-description">{member.description}</p>
                  <div className="team-responsibilities">
                    <h4>Key Responsibilities:</h4>
                    <ul>
                      {member.responsibilities.map((resp, idx) => (
                        <li key={idx}>{resp}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Tech Stack */}
      <section className="tech-stack">
        <div className="container">
          <div className="section-header">
            <h2>Technology Stack</h2>
            <p>Tools & Technologies We Used</p>
          </div>
          <div className="tech-grid">
            {techStack.map((tech, index) => (
              <div key={index} className="tech-card">
                <i className={`fab ${tech.icon}`}></i>
                <span>{tech.name}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Contact Section */}
      <section className="contact-section">
        <div className="container">
          <div className="section-header">
            <h2>Get In Touch</h2>
            <p>We'd Love to Hear From You</p>
          </div>
          <div className="contact-content">
            <div className="contact-info">
              <div className="contact-item">
                <i className="fas fa-envelope"></i>
                <div>
                  <h4>Email Us</h4>
                  <p>hrms-project@example.com</p>
                </div>
              </div>
              <div className="contact-item">
                <i className="fas fa-map-marker-alt"></i>
                <div>
                  <h4>Location</h4>
                  <p>University Campus, Pakistan</p>
                </div>
              </div>
              <div className="contact-item">
                <i className="fas fa-calendar"></i>
                <div>
                  <h4>Project Year</h4>
                  <p>2024 - Final Year Project</p>
                </div>
              </div>
            </div>
            <div className="contact-cta">
              <h3>Interested in Our Project?</h3>
              <p>Feel free to reach out for collaboration, feedback, or any questions about our HRMS system.</p>
              <Link to="/modules" className="btn-primary">View Modules</Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default About;