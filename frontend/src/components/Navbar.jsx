import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useTheme } from '../context/ThemeContext';
import { 
  Sun, 
  Moon, 
  Menu, 
  X, 
  Sparkles, 
  ShieldCheck, 
  Layers, 
  ArrowRight,
  LogIn,
  CalendarCheck
} from 'lucide-react';
import './Navbar.css';

const Navbar = () => {
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const location = useLocation();
  const { theme, toggleTheme, isDark } = useTheme();

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 25);
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const toggleMobileMenu = () => {
    setMobileMenuOpen(!mobileMenuOpen);
  };

  const closeMobileMenu = () => {
    setMobileMenuOpen(false);
  };

  const isCurrent = (path) => location.pathname === path;

  return (
    <nav className={`saas-navbar ${scrolled ? 'scrolled' : ''} ${isDark ? 'nav-dark' : 'nav-light'}`}>
      <div className="navbar-container">
        {/* Brand Logo */}
        <div className="nav-brand">
          <Link to="/" className="brand-link" onClick={closeMobileMenu}>
            <div className="brand-icon-box">
              <ShieldCheck className="brand-icon" size={20} />
            </div>
            <div className="brand-text-wrap">
              <span className="brand-title">HREVIA<span className="brand-accent">-X</span></span>
              <span className="brand-badge">SaaS 2.0</span>
            </div>
          </Link>
        </div>

        {/* Desktop Navigation Links */}
        <ul className="nav-links desktop-only">
          <li>
            <Link 
              to="/" 
              className={`nav-link ${isCurrent('/') ? 'active' : ''}`}
            >
              Home
            </Link>
          </li>
          <li>
            <Link 
              to="/modules" 
              className={`nav-link ${isCurrent('/modules') ? 'active' : ''}`}
            >
              Modules
            </Link>
          </li>
          <li>
            <a 
              href="/#features" 
              className="nav-link"
              onClick={(e) => {
                if (location.pathname === '/') {
                  e.preventDefault();
                  document.getElementById('features')?.scrollIntoView({ behavior: 'smooth' });
                }
              }}
            >
              Features
            </a>
          </li>
          <li>
            <a 
              href="/#pricing" 
              className="nav-link"
              onClick={(e) => {
                if (location.pathname === '/') {
                  e.preventDefault();
                  document.getElementById('pricing')?.scrollIntoView({ behavior: 'smooth' });
                }
              }}
            >
              Pricing
            </a>
          </li>
          <li>
            <Link 
              to="/about" 
              className={`nav-link ${isCurrent('/about') ? 'active' : ''}`}
            >
              About
            </Link>
          </li>
        </ul>

        {/* Right Actions: Theme Toggle + CTAs */}
        <div className="nav-actions desktop-only">
          {/* Light / Dark Mode Toggle */}
          <button 
            type="button"
            className="theme-toggle-btn"
            onClick={toggleTheme}
            aria-label="Toggle theme mode"
            title={isDark ? "Switch to Light Mode" : "Switch to Dark Mode"}
          >
            {isDark ? (
              <>
                <Sun size={17} className="theme-icon sun-icon" />
                <span className="theme-label">Light</span>
              </>
            ) : (
              <>
                <Moon size={17} className="theme-icon moon-icon" />
                <span className="theme-label">Dark</span>
              </>
            )}
          </button>

          {/* Login Portal */}
          <Link to="/login" className="btn-nav-login">
            <LogIn size={15} />
            <span>Login</span>
          </Link>

          {/* Demo Booking CTA */}
          <Link to="/contact" className="btn-nav-demo">
            <span>Request Demo</span>
            <ArrowRight size={14} />
          </Link>
        </div>

        {/* Mobile Hamburger Toggle */}
        <div className="mobile-toggle-group">
          <button 
            type="button"
            className="theme-toggle-btn-mobile"
            onClick={toggleTheme}
            aria-label="Toggle theme"
          >
            {isDark ? <Sun size={18} /> : <Moon size={18} />}
          </button>

          <button
            className="mobile-menu-btn"
            onClick={toggleMobileMenu}
            aria-label="Toggle mobile navigation menu"
          >
            {mobileMenuOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div className={`mobile-drawer ${isDark ? 'drawer-dark' : 'drawer-light'}`}>
          <ul className="mobile-nav-list">
            <li>
              <Link to="/" onClick={closeMobileMenu} className={isCurrent('/') ? 'active' : ''}>
                Home
              </Link>
            </li>
            <li>
              <Link to="/modules" onClick={closeMobileMenu} className={isCurrent('/modules') ? 'active' : ''}>
                Modules
              </Link>
            </li>
            <li>
              <a 
                href="/#features" 
                onClick={(e) => {
                  closeMobileMenu();
                  if (location.pathname === '/') {
                    e.preventDefault();
                    document.getElementById('features')?.scrollIntoView({ behavior: 'smooth' });
                  }
                }}
              >
                Features
              </a>
            </li>
            <li>
              <a 
                href="/#pricing" 
                onClick={(e) => {
                  closeMobileMenu();
                  if (location.pathname === '/') {
                    e.preventDefault();
                    document.getElementById('pricing')?.scrollIntoView({ behavior: 'smooth' });
                  }
                }}
              >
                Pricing
              </a>
            </li>
            <li>
              <Link to="/about" onClick={closeMobileMenu} className={isCurrent('/about') ? 'active' : ''}>
                About
              </Link>
            </li>
          </ul>

          <div className="mobile-drawer-footer">
            <Link to="/login" onClick={closeMobileMenu} className="btn-mobile-login">
              <LogIn size={16} />
              <span>Login to Portal</span>
            </Link>
            <Link to="/contact" onClick={closeMobileMenu} className="btn-mobile-demo">
              <CalendarCheck size={16} />
              <span>Book SaaS Demo</span>
            </Link>
          </div>
        </div>
      )}
    </nav>
  );
};

export default Navbar;
