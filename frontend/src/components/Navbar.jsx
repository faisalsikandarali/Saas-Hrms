import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import './Navbar.css';

const Navbar = () => {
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

  return (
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
  );
};

export default Navbar;