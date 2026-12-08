import { useState, useEffect } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { 
  Mail, 
  Lock, 
  Eye, 
  EyeOff, 
  ArrowRight, 
  ShieldCheck, 
  Sparkles, 
  Sun, 
  Moon, 
  ArrowLeft, 
  CheckCircle2, 
  AlertCircle,
  Users
} from 'lucide-react';
import './Login.css';

const Login = () => {
  const { theme, toggleTheme, isDark } = useTheme();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuth();

  useEffect(() => {
    if (location.state?.message) {
      setSuccess(location.state.message);
    }
  }, [location.state]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    const result = await login(email, password);

    if (result.success) {
      const role = result.user.role;
      const roleToRoute = {
        'super_admin': '/super-admin',
        'sales_agent': '/sales-portal',
        'company_admin': '/company-admin',
        'hr_manager': '/hr-manager',
        'employee': '/employee',
        'ceo_analytics': '/company-admin',
        'dept_manager': '/hr-manager',
        'payroll_finance': '/hr-manager'
      };
      
      navigate(roleToRoute[role] || '/dashboard');
    } else {
      setError(result.error || 'Invalid email or password. Please try again.');
      setLoading(false);
    }
  };

  return (
    <div className={`saas-login-wrapper ${isDark ? 'theme-dark' : 'theme-light'}`}>
      {/* Background Mesh Glow */}
      <div className="login-ambient-glow"></div>

      {/* Top Floating Bar: Back to Home + Theme Switcher */}
      <div className="login-top-bar">
        <Link to="/" className="btn-back-home">
          <ArrowLeft size={16} />
          <span>Back to Home</span>
        </Link>

        <button 
          type="button" 
          className="login-theme-btn" 
          onClick={toggleTheme}
          title={isDark ? "Switch to Light Mode" : "Switch to Dark Mode"}
        >
          {isDark ? <Sun size={17} className="sun-icon" /> : <Moon size={17} className="moon-icon" />}
          <span>{isDark ? 'Light' : 'Dark'}</span>
        </button>
      </div>

      {/* Main SaaS Login Split Card */}
      <div className="saas-login-container">
        {/* Left Visual Column with User's Image */}
        <div className="login-visual-pane">
          <div className="login-visual-bg"></div>
          <div className="login-visual-overlay">
            {/* Top Brand Tag */}
            <div className="visual-brand-badge">
              <ShieldCheck size={18} className="visual-brand-icon" />
              <span>HREVIA-X • Enterprise SaaS</span>
            </div>

            <div className="visual-main-text">
              <h2>Powering Connected & Productive Workforces</h2>
              <p>
                Secure access to intelligent contactless facial attendance, automated 
                dual-rate overtime, and transparent employee payroll portals.
              </p>
            </div>

            {/* Feature Highlights with Icons */}
            <div className="visual-features-stack">
              <div className="visual-feature-chip">
                <Sparkles size={16} className="feature-chip-icon text-indigo-400" />
                <span>Contactless AI Face Biometric Verification</span>
              </div>
              <div className="visual-feature-chip">
                <CheckCircle2 size={16} className="feature-chip-icon text-emerald-400" />
                <span>Automated 1.5× & 2.0× Dual-Rate Overtime Engine</span>
              </div>
              <div className="visual-feature-chip">
                <ShieldCheck size={16} className="feature-chip-icon text-cyan-400" />
                <span>Multi-Tenant Row-Level Database Isolation</span>
              </div>
            </div>

            {/* Micro Human Quote Card */}
            <div className="visual-quote-card">
              <div className="quote-stars">★★★★★</div>
              <p className="quote-body">
                "Our employees love checking shift history and downloading PDF payslips in seconds from their phones."
              </p>
              <div className="quote-footer">
                <div className="quote-avatar">AS</div>
                <div>
                  <div className="quote-name">Ayesha Siddiqui</div>
                  <div className="quote-sub">Head of People & Culture • TechNexus</div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Form Column */}
        <div className="login-form-pane">
          <div className="login-form-content">
            <div className="login-header">
              <div className="header-brand-logo">
                <ShieldCheck size={24} className="header-logo-icon" />
                <span className="header-logo-text">HREVIA<span className="header-accent">-X</span></span>
              </div>
              <h1 className="login-title">Sign in to your Portal</h1>
              <p className="login-subtitle">Enter your corporate credentials to continue</p>
            </div>

            {/* Success Notification */}
            {success && (
              <div className="login-alert alert-success">
                <CheckCircle2 size={17} className="alert-icon" />
                <span>{success}</span>
              </div>
            )}

            {/* Error Notification */}
            {error && (
              <div className="login-alert alert-error">
                <AlertCircle size={17} className="alert-icon" />
                <span>{error}</span>
              </div>
            )}

            {/* Login Form */}
            <form onSubmit={handleSubmit} className="saas-form">
              <div className="form-field">
                <label htmlFor="email">Work Email Address</label>
                <div className="input-group">
                  <Mail size={17} className="field-icon" />
                  <input
                    type="email"
                    id="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@company.com"
                    autoComplete="email"
                    required
                  />
                </div>
              </div>

              <div className="form-field">
                <div className="label-with-link">
                  <label htmlFor="password">Account Password</label>
                  <Link to="/forgot-password" className="link-forgot">
                    Forgot password?
                  </Link>
                </div>
                <div className="input-group">
                  <Lock size={17} className="field-icon" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    id="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your secure password"
                    autoComplete="current-password"
                    required
                  />
                  <button
                    type="button"
                    className="btn-toggle-eye"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                  </button>
                </div>
              </div>

              <div className="form-options-row">
                <label className="remember-checkbox">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                  />
                  <span>Keep me signed in</span>
                </label>
              </div>

              {/* Quick Role Email Presets (password entered securely by user) */}
              <div className="quick-roles-pills-row" style={{ margin: '14px 0', fontSize: '11px' }}>
                <span style={{ color: '#64748B', display: 'block', marginBottom: '6px', fontWeight: 600 }}>
                  ⚡ Quick Role Presets:
                </span>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                  <button
                    type="button"
                    style={{ background: '#EEF2FF', color: '#4F46E5', border: '1px solid #C7D2FE', padding: '4px 8px', borderRadius: '6px', fontSize: '11px', fontWeight: 700, cursor: 'pointer' }}
                    onClick={() => { setEmail('super_admin@hrms.com'); setPassword(''); document.getElementById('password')?.focus(); }}
                  >
                    👑 SaaS Admin
                  </button>
                  <button
                    type="button"
                    style={{ background: '#EFF6FF', color: '#2563EB', border: '1px solid #BFDBFE', padding: '4px 8px', borderRadius: '6px', fontSize: '11px', fontWeight: 700, cursor: 'pointer' }}
                    onClick={() => { setEmail('sales@hrevia.com'); setPassword(''); document.getElementById('password')?.focus(); }}
                  >
                    🚀 Sales Desk
                  </button>
                  <button
                    type="button"
                    style={{ background: '#F5F3FF', color: '#7C3AED', border: '1px solid #DDD6FE', padding: '4px 8px', borderRadius: '6px', fontSize: '11px', fontWeight: 700, cursor: 'pointer' }}
                    onClick={() => { setEmail('company_admin@hrms.com'); setPassword(''); document.getElementById('password')?.focus(); }}
                  >
                    🏢 Company Admin
                  </button>
                  <button
                    type="button"
                    style={{ background: '#ECFDF5', color: '#059669', border: '1px solid #A7F3D0', padding: '4px 8px', borderRadius: '6px', fontSize: '11px', fontWeight: 700, cursor: 'pointer' }}
                    onClick={() => { setEmail('hr_manager@hrms.com'); setPassword(''); document.getElementById('password')?.focus(); }}
                  >
                    👥 HR Manager
                  </button>
                  <button
                    type="button"
                    style={{ background: '#FFFBEB', color: '#D97706', border: '1px solid #FDE68A', padding: '4px 8px', borderRadius: '6px', fontSize: '11px', fontWeight: 700, cursor: 'pointer' }}
                    onClick={() => { setEmail('dept_manager@hrms.com'); setPassword(''); document.getElementById('password')?.focus(); }}
                  >
                    🗂️ Dept Manager
                  </button>
                  <button
                    type="button"
                    style={{ background: '#FDF2F8', color: '#DB2777', border: '1px solid #FBCFE8', padding: '4px 8px', borderRadius: '6px', fontSize: '11px', fontWeight: 700, cursor: 'pointer' }}
                    onClick={() => { setEmail('payroll_finance@hrms.com'); setPassword(''); document.getElementById('password')?.focus(); }}
                  >
                    💰 Payroll Finance
                  </button>
                  <button
                    type="button"
                    style={{ background: '#ECFEFF', color: '#0891B2', border: '1px solid #A5F3FC', padding: '4px 8px', borderRadius: '6px', fontSize: '11px', fontWeight: 700, cursor: 'pointer' }}
                    onClick={() => { setEmail('ceo_analytics@hrms.com'); setPassword(''); document.getElementById('password')?.focus(); }}
                  >
                    📈 CEO Analytics
                  </button>
                  <button
                    type="button"
                    style={{ background: '#F1F5F9', color: '#475569', border: '1px solid #CBD5E1', padding: '4px 8px', borderRadius: '6px', fontSize: '11px', fontWeight: 700, cursor: 'pointer' }}
                    onClick={() => { setEmail('employee@hrms.com'); setPassword(''); document.getElementById('password')?.focus(); }}
                  >
                    👤 Employee
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="btn-submit-login"
              >
                {loading ? (
                  <span className="btn-loading-wrap">
                    <span className="spinner-dot"></span>
                    Authenticating credentials...
                  </span>
                ) : (
                  <>
                    <span>Sign In to Workspace</span>
                    <ArrowRight size={17} />
                  </>
                )}
              </button>
            </form>

            {/* Footer Links & Demo Booking */}
            <div className="login-pane-footer">
              <p className="footer-demo-prompt">
                Evaluating for your organization?{' '}
                <Link to="/contact" className="link-demo-highlight">
                  Schedule Free Demo
                </Link>
              </p>
              <div className="security-notice">
                <ShieldCheck size={14} className="security-lock" />
                <span>256-Bit TLS Encrypted • Strict Row-Level Data Privacy</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
