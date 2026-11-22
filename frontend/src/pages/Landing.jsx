import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import { useTheme } from '../context/ThemeContext';
import { 
  Camera, 
  Clock, 
  Calendar, 
  DollarSign, 
  BarChart3, 
  ShieldCheck, 
  Sparkles, 
  ArrowRight, 
  Check, 
  Zap, 
  Users, 
  Building2, 
  FileText, 
  Bell, 
  Lock, 
  CheckCircle2, 
  Play, 
  ChevronRight,
  ChevronLeft,
  TrendingUp,
  Heart,
  Smile,
  Award,
  Coffee,
  Sun,
  Moon,
  MessageSquare,
  HelpCircle
} from 'lucide-react';
import './Landing.css';

const HERO_SLIDES = [
  {
    id: 0,
    tabLabel: 'Employee Directory',
    tag: 'People First',
    title: 'Complete Employee Lifecycle & Digital Dossiers',
    desc: 'Empower your HR team and employees with modern self-service profiles, emergency contacts, branch assignments, and digital document vaults — zero paper clutter.',
    image: '/img/1.png',
    statBadge: '10,000+ Active Profiles Managed',
    statSub: '99.8% Record Accuracy',
    color: '#3b82f6'
  },
  {
    id: 1,
    tabLabel: 'AI Smart Attendance',
    tag: 'Contactless AI',
    title: 'Instant Face Verification — Zero Buddy Punching',
    desc: 'Lightning-fast contactless attendance with live face verification. Eliminates punch cards, fingerprints, and buddy punching while respecting employee biometric privacy.',
    image: '/img/4.png',
    statBadge: '0.2s Check-In Speed',
    statSub: '100% Anti-Spoofing & Anti-Proxy',
    color: '#8b5cf6'
  },
  {
    id: 2,
    tabLabel: 'Executive Analytics',
    tag: 'Real-Time Telemetry',
    title: 'Live HR Intelligence & Instant Payroll Calculation',
    desc: 'Monitor real-time shift presence, dual-rate overtime hours, and salary costs on interactive executive dashboards with 1-click audit-ready PDF payslip downloads.',
    image: '/img/screen.png',
    statBadge: '28+ Monthly Hours Saved',
    statSub: 'Automated PKR Payroll Engine',
    color: '#10b981'
  }
];

const CORE_MODULES = [
  {
    id: 'biometrics',
    title: 'AI Face Biometric Attendance',
    badge: 'Flagship AI',
    desc: 'Contactless attendance tracking via any webcam or mobile camera. 68-landmark facial detector with 128-d encoding vectors achieves sub-second verification.',
    features: ['Contactless check-in/out in <0.5s', 'No expensive fingerprint hardware needed', 'Anti-buddy punching verification', 'Works offline in local network (LAN) mode'],
    icon: Camera,
    color: '#3b82f6'
  },
  {
    id: 'overtime',
    title: 'Smart Dual-Rate Overtime',
    badge: 'Automation',
    desc: 'Automatically classifies worked hours beyond shift into Regular Overtime (1.5× rate up to 2 hours) and Double Overtime (2.0× rate), feeding directly into payroll.',
    features: ['1.5× Regular & 2.0× Double OT rates', 'Configurable shift start/end grace periods', 'Late arrival penalty deductions', 'Department-specific shift schedules'],
    icon: Clock,
    color: '#8b5cf6'
  },
  {
    id: 'leave',
    title: '2-Tier Leave Hierarchy',
    badge: 'Workflow',
    desc: 'Streamlined approval pipeline: Employee applies → Department Manager reviews (L1) → HR Manager issues final decision (L2) with automatic calendar sync.',
    features: ['Annual, Sick, & Casual balance tracking', 'Department Manager L1 approval queue', 'HR Manager L2 final decision governance', 'Automatic unpaid leave payroll deduction'],
    icon: Calendar,
    color: '#10b981'
  },
  {
    id: 'payroll',
    title: 'Dynamic Payroll & PDF Payslips',
    badge: 'Compliant',
    desc: 'Instant calculation of gross salary, tax brackets, provident fund, insurance, unpaid leave deductions, and net payouts with 1-click client-side PDF payslips.',
    features: ['Client-side PDF generation in <3 seconds', 'Automatic allowances and deductions breakdown', 'Locked audit-compliant payroll records', 'One-click salary disbursement reports'],
    icon: DollarSign,
    color: '#f59e0b'
  },
  {
    id: 'performance',
    title: 'Objective KPIs & 360° Appraisals',
    badge: 'Analytics',
    desc: 'Set SMART goals, track quantitative KPI metrics, and run end-of-cycle 360-degree reviews with automated Performance Improvement Plans (PIPs) for underperformers.',
    features: ['Quantitative SMART goal setting', '360° peer and manager evaluation cycles', 'Weighted aggregate appraisal scores', 'Automated PIP flagging when score < 50'],
    icon: BarChart3,
    color: '#ec4899'
  },
  {
    id: 'security',
    title: 'Row-Level Multi-Tenant Cloud',
    badge: 'Enterprise Security',
    desc: 'Shared-database architecture with strict row-level isolation via MongoDB organization ObjectId foreign keys. Zero cross-tenant data leakage guaranteed.',
    features: ['Row-level multi-tenant data isolation', 'Encrypted 128-d biometric vectors (no raw photos)', 'Role-based access control across 6 roles', 'Immutable audit logs on all sensitive actions'],
    icon: ShieldCheck,
    color: '#06b6d4'
  }
];

const HUMAN_EXPERIENCE_PILLARS = [
  {
    icon: Heart,
    title: 'Empathy in Attendance',
    desc: 'Configurable grace periods (e.g. 15-min traffic allowance) and easy 1-click correction requests so hardworking employees are never unfairly penalized.',
    tag: 'Kind & Fair'
  },
  {
    icon: Smile,
    title: 'Total Pay Transparency',
    desc: 'Staff can view their exact salary calculations, tax breakdowns, and earned overtime (1.5×/2.0×) in real time right from their self-service phone portal.',
    tag: 'Zero Surprises'
  },
  {
    icon: Coffee,
    title: 'Frictionless Leave & Rest',
    desc: 'Apply for medical or vacation leave in under 10 seconds. Automated WhatsApp and email notifications keep managers and teams seamlessly in the loop.',
    tag: 'Quick & Dignified'
  },
  {
    icon: ShieldCheck,
    title: 'Biometric Privacy First',
    desc: 'We strictly store irreversible 128-d math matrices, never raw photos or intrusive surveillance. Your employees retain full data sovereignty and peace of mind.',
    tag: 'Private & Secure'
  }
];

const PRICING_TIERS = [
  {
    id: 'starter',
    name: 'Starter Plan',
    tier: 'Small Business',
    price: 'PKR 6,500',
    period: '/ month',
    desc: 'Ideal for startups and small organizations seeking modern HR automation.',
    headcount: 'Up to 50 Employee Seats',
    highlighted: false,
    features: [
      'Contactless AI Face Biometric Attendance',
      'Employee Directory & 360° Digital Profiles',
      'Basic Leave Tracking & Balances',
      'Standard Payroll Calculation',
      'EVIA-X Virtual Assistant Support',
      'Standard Email & In-App Support'
    ],
    ctaText: 'Get Started with Starter',
    ctaLink: '/contact?plan=starter'
  },
  {
    id: 'growth',
    name: 'Growth Plan',
    tier: 'Mid-Sized Enterprises',
    price: 'PKR 14,500',
    period: '/ month',
    desc: 'Engineered for scaling companies with multi-branch and multi-shift operations.',
    headcount: '51 – 200 Employee Seats',
    highlighted: true,
    badge: 'Most Popular',
    features: [
      'Everything in Starter Plan, PLUS:',
      'Smart Dual-Rate Overtime Engine (1.5× / 2.0×)',
      'Multi-Shift Schedules with Grace Periods',
      '2-Tier Leave Approval Workflow (Dept & HR)',
      '1-Click PDF Payslip Client-Side Engine',
      'Performance Reviews & KPI Goal Setting',
      'EVIA-X Role-Aware Intelligent HR Copilot',
      'Priority WhatsApp & Phone Support'
    ],
    ctaText: 'Book Growth Plan Demo',
    ctaLink: '/contact?plan=growth'
  },
  {
    id: 'enterprise',
    name: 'Enterprise Plan',
    tier: 'Large Corporations',
    price: 'PKR 28,000+',
    period: '/ month',
    desc: 'Custom enterprise-grade deployment with dedicated account management and SLA.',
    headcount: '200+ Employee Seats',
    highlighted: false,
    features: [
      'Unlimited Employee Seats & Branches',
      'Complete Multi-Tenant Row-Level Security',
      'LAN Mode On-Premise Biometric Failover',
      'Custom Overtime & Tax Bracket Rules',
      'Full Audit Trail & Immutable Action Logs',
      'Dedicated Account Manager & 99.9% SLA',
      'EVIA-X Full AI Copilot with Custom Memory',
      'Custom API & ERP Integrations'
    ],
    ctaText: 'Request Enterprise Quote',
    ctaLink: '/contact?plan=enterprise'
  }
];

const TESTIMONIALS = [
  {
    quote: "HREVIA-X cut our monthly payroll cycle from 4 exhausting days to just 35 minutes. Our employees love having instant access to transparent PDF payslips on their phones.",
    author: "Ayesha Siddiqui",
    role: "Head of People & Culture",
    company: "TechNexus Technologies",
    avatar: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=120&h=120&fit=crop&crop=face"
  },
  {
    quote: "Buddy punching and manual time cards were causing serious payroll discrepancies across our 3 branches. The contactless facial attendance system completely eliminated time theft in our first week.",
    author: "Hamza Tariq",
    role: "Operations Director",
    company: "Apex Logistics & Supply Chain",
    avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=120&h=120&fit=crop&crop=face"
  },
  {
    quote: "The EVIA-X bot is extraordinary. Employees can ask about leave balances, overtime policies, or shift grace rules in natural Roman Urdu and get answers instantly without emailing HR.",
    author: "Zainab Malik",
    role: "Senior HR Business Partner",
    company: "CloudScale Software Group",
    avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=120&h=120&fit=crop&crop=face"
  }
];

const FAQS = [
  {
    q: "How does the AI face biometric attendance work, and do we need special hardware?",
    a: "No expensive proprietary hardware is needed! Any standard office webcam, tablet, or smartphone camera works seamlessly. The system uses a 68-point facial landmark algorithm that encodes the face into a 128-dimensional encrypted vector in less than 0.2 seconds with anti-spoofing protection."
  },
  {
    q: "Are raw facial photos saved on the server or in the database?",
    a: "Never. For privacy compliance and employee dignity, raw photos are never stored. Only irreversible mathematical coordinate vectors are saved, which cannot be reverse-engineered back into an image."
  },
  {
    q: "How does the Dual-Rate Overtime Engine calculate extra hours?",
    a: "The engine monitors employee checkout time against their shift schedule. Any excess beyond the grace threshold is split into Regular Overtime (1.5× hourly rate up to 2 hours) and Double Overtime (2.0× hourly rate beyond 2 hours), feeding directly into the monthly payroll module."
  },
  {
    q: "Can our employees apply for leaves and view payslips from their mobile phones?",
    a: "Yes! Every employee receives their own Employee Self-Service (ESS) login to check shift history, submit leave requests with automated manager routing, and download branded PDF payslips anytime."
  },
  {
    q: "How does multi-tenant data isolation work?",
    a: "Each client organization is assigned a unique secure identifier. All database operations strictly enforce row-level scoping (`organization: req.user.organization`), guaranteeing that no company can ever view or access another company's data."
  }
];

const Landing = () => {
  const navigate = useNavigate();
  const { theme, isDark } = useTheme();

  // Active Hero Slide
  const [activeSlide, setActiveSlide] = useState(0);
  const [autoPlay, setAutoPlay] = useState(true);

  // Active FAQ
  const [openFaq, setOpenFaq] = useState(null);

  // Auto slide carousel
  useEffect(() => {
    if (!autoPlay) return;
    const interval = setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 5500);
    return () => clearInterval(interval);
  }, [autoPlay]);

  const toggleFaq = (index) => {
    setOpenFaq(openFaq === index ? null : index);
  };

  const currentSlideData = HERO_SLIDES[activeSlide];

  return (
    <div className={`landing-root ${isDark ? 'landing-dark' : 'landing-light'}`}>
      {/* Top Universal Navbar with Dark/Light Toggle */}
      <Navbar />

      {/* Hero Section with User Images & Human Feel */}
      <section className="saas-hero-section">
        <div className="hero-glow-bg"></div>
        <div className="hero-container">
          {/* Hero Header Content */}
          <div className="hero-content">
            <div className="hero-pill-badge">
              <Sparkles size={15} className="pill-sparkle" />
              <span>Next-Gen B2B SaaS HRMS • Built for Real People</span>
            </div>

            <h1 className="hero-headline">
              The Intelligent HRMS That Puts <span className="gradient-text">People First</span>
            </h1>

            <p className="hero-subtext">
              From instant contactless AI face attendance to automated dual-rate overtime, 
              transparent payroll, and self-service leave management — give your team a modern 
              workplace experience they will truly love.
            </p>

            <div className="hero-cta-group">
              <Link to="/contact" className="btn-hero-primary">
                <span>Book a Live Demo</span>
                <ArrowRight size={17} />
              </Link>
              <Link to="/modules" className="btn-hero-secondary">
                <span>Explore 6 Core Modules</span>
                <ChevronRight size={17} />
              </Link>
            </div>

            {/* Human Social Proof & Avatars */}
            <div className="hero-social-proof">
              <div className="avatar-stack">
                <img src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=90&h=90&fit=crop&crop=face" alt="User" />
                <img src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=90&h=90&fit=crop&crop=face" alt="User" />
                <img src="https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=90&h=90&fit=crop&crop=face" alt="User" />
                <img src="https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=90&h=90&fit=crop&crop=face" alt="User" />
                <div className="avatar-more">+500</div>
              </div>
              <div className="proof-text-block">
                <div className="proof-stars">
                  {'★'.repeat(5)}
                  <span className="proof-score">4.9 / 5.0</span>
                </div>
                <div className="proof-label">Trusted by 10,000+ employees across 500+ leading companies</div>
              </div>
            </div>
          </div>

          {/* Interactive Hero Image Slider Showcase (User Images: 1.png, 4.png, screen.png) */}
          <div 
            className="hero-showcase-wrapper"
            onMouseEnter={() => setAutoPlay(false)}
            onMouseLeave={() => setAutoPlay(true)}
          >
            {/* Tab Selectors */}
            <div className="showcase-tabs">
              {HERO_SLIDES.map((slide, idx) => (
                <button
                  key={slide.id}
                  type="button"
                  className={`showcase-tab-btn ${activeSlide === idx ? 'active' : ''}`}
                  onClick={() => setActiveSlide(idx)}
                >
                  <span className="tab-indicator"></span>
                  <span className="tab-name">{slide.tabLabel}</span>
                </button>
              ))}
            </div>

            {/* Browser / Application Mockup Frame */}
            <div className="mockup-frame">
              <div className="mockup-header-bar">
                <div className="mac-dots">
                  <span className="mac-dot red"></span>
                  <span className="mac-dot yellow"></span>
                  <span className="mac-dot green"></span>
                </div>
                <div className="mockup-url-bar">
                  <Lock size={12} className="url-lock-icon" />
                  <span className="url-text">https://app.hreviax.com/dashboard/analytics</span>
                </div>
                <div className="mockup-actions">
                  <button 
                    type="button" 
                    className="slide-nav-btn" 
                    onClick={() => setActiveSlide((prev) => (prev - 1 + HERO_SLIDES.length) % HERO_SLIDES.length)}
                    aria-label="Previous slide"
                  >
                    <ChevronLeft size={16} />
                  </button>
                  <button 
                    type="button" 
                    className="slide-nav-btn" 
                    onClick={() => setActiveSlide((prev) => (prev + 1) % HERO_SLIDES.length)}
                    aria-label="Next slide"
                  >
                    <ChevronRight size={16} />
                  </button>
                </div>
              </div>

              {/* Mockup Body with User's Exact Images */}
              <div className="mockup-screen-container">
                <img 
                  src={currentSlideData.image} 
                  alt={currentSlideData.title}
                  className="mockup-main-image"
                />

                {/* Floating Metric Overlays */}
                <div className="floating-metric-card top-right-card">
                  <div className="floating-metric-icon" style={{ background: currentSlideData.color }}>
                    <Sparkles size={16} color="#fff" />
                  </div>
                  <div>
                    <div className="floating-metric-title">{currentSlideData.statBadge}</div>
                    <div className="floating-metric-sub">{currentSlideData.statSub}</div>
                  </div>
                </div>

                <div className="floating-metric-card bottom-left-card">
                  <div className="pulse-circle"></div>
                  <div>
                    <div className="floating-live-title">Live Telemetry Active</div>
                    <div className="floating-live-sub">Zero Buddy Punching • 100% Secure</div>
                  </div>
                </div>
              </div>

              {/* Slide Caption Bottom */}
              <div className="mockup-footer-caption">
                <div className="caption-badge" style={{ borderColor: currentSlideData.color, color: currentSlideData.color }}>
                  {currentSlideData.tag}
                </div>
                <h3 className="caption-title">{currentSlideData.title}</h3>
                <p className="caption-desc">{currentSlideData.desc}</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Human-Centric Experience Pillars Section */}
      <section className="human-pillars-section">
        <div className="container">
          <div className="section-head text-center">
            <div className="section-pill">
              <Heart size={14} className="heart-icon" />
              <span>Human-First Philosophy</span>
            </div>
            <h2 className="section-title">Built with Empathy for Modern Teams</h2>
            <p className="section-subtitle">
              Software shouldn't feel like a digital prison. HREVIA-X is designed to foster dignity, 
              transparency, and trust between management and employees.
            </p>
          </div>

          <div className="pillars-grid">
            {HUMAN_EXPERIENCE_PILLARS.map((pillar, idx) => {
              const Icon = pillar.icon;
              return (
                <div key={idx} className="pillar-card">
                  <div className="pillar-icon-box">
                    <Icon size={24} />
                  </div>
                  <span className="pillar-tag">{pillar.tag}</span>
                  <h3 className="pillar-title">{pillar.title}</h3>
                  <p className="pillar-desc">{pillar.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Core HR Modules Section (Strictly 6 Modules) */}
      <section className="modules-overview-section" id="features">
        <div className="container">
          <div className="section-head text-center">
            <div className="section-pill">
              <Zap size={14} />
              <span>Core Modules</span>
            </div>
            <h2 className="section-title">6 Core Pillars Powering Enterprise Operations</h2>
            <p className="section-subtitle">
              A fully integrated, cloud-native suite eliminating spreadsheets, timecard hardware, and payroll friction.
            </p>
          </div>

          <div className="modules-grid-6">
            {CORE_MODULES.map((mod) => {
              const Icon = mod.icon;
              return (
                <div key={mod.id} className="module-item-card">
                  <div className="card-top-row">
                    <div className="module-icon-container" style={{ background: `${mod.color}15`, color: mod.color }}>
                      <Icon size={22} />
                    </div>
                    <span className="module-card-badge">{mod.badge}</span>
                  </div>
                  <h3 className="module-item-title">{mod.title}</h3>
                  <p className="module-item-desc">{mod.desc}</p>
                  <ul className="module-item-bullets">
                    {mod.features.map((feat, fIdx) => (
                      <li key={fIdx}>
                        <Check size={14} className="check-bullet" style={{ color: mod.color }} />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* EVIA-X Intelligent AI Copilot Banner */}
      <section className="eviax-spotlight-section">
        <div className="container">
          <div className="eviax-banner-card">
            <div className="eviax-content">
              <div className="eviax-badge">
                <Sparkles size={16} />
                <span>Meet EVIA-X • Your AI HR Copilot</span>
              </div>
              <h2 className="eviax-title">
                Natural Language HR Intelligence at Your Fingertips
              </h2>
              <p className="eviax-desc">
                Need to know today's late arrivals, calculate pending leave liability, or check 
                attendance anomaly patterns? Just ask EVIA-X in plain English or Roman Urdu. 
                Strict multi-tenant security ensures zero credential or cross-company leakage.
              </p>
              <div className="eviax-chips">
                <span className="eviax-chip">"Who is late in Engineering today?"</span>
                <span className="eviax-chip">"Show total overtime PKR for shift B"</span>
                <span className="eviax-chip">"Pending leave approvals queue"</span>
              </div>
              <div className="eviax-action-row">
                <Link to="/contact" className="btn-eviax-demo">
                  <span>Experience EVIA-X in Action</span>
                  <ArrowRight size={16} />
                </Link>
                <div className="eviax-safe-tag">
                  <ShieldCheck size={16} />
                  <span>Zero-Credential Safe • 100% Tenant Isolated</span>
                </div>
              </div>
            </div>
            <div className="eviax-preview-pane">
              <div className="chat-preview-box">
                <div className="chat-msg bot-msg">
                  <div className="chat-bot-avatar">EX</div>
                  <div className="chat-bubble">
                    <strong>EVIA-X Assistant:</strong>
                    <p>Assalam-o-Alaikum! Today's attendance is <strong>98.4%</strong>. 3 team members are on approved annual leave, and 2 overtime requests are pending your review.</p>
                  </div>
                </div>
                <div className="chat-msg user-msg">
                  <div className="chat-bubble">
                    <p>What is our projected overtime expense this week?</p>
                  </div>
                </div>
                <div className="chat-msg bot-msg">
                  <div className="chat-bot-avatar">EX</div>
                  <div className="chat-bubble">
                    <p>Projected Overtime is <strong>PKR 34,500</strong> (18.5 Regular OT hrs @ 1.5×, 4.0 Double OT hrs @ 2.0×).</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Transparent B2B SaaS Pricing Section */}
      <section className="pricing-section" id="pricing">
        <div className="container">
          <div className="section-head text-center">
            <div className="section-pill">
              <DollarSign size={14} />
              <span>Transparent SaaS Pricing</span>
            </div>
            <h2 className="section-title">Simple, Predictable Plans for Growing Teams</h2>
            <p className="section-subtitle">
              All plans include core biometric facial attendance, self-service portals, and secure cloud hosting in Pakistani Rupees (PKR).
            </p>
          </div>

          <div className="pricing-grid">
            {PRICING_TIERS.map((tier) => (
              <div 
                key={tier.id} 
                className={`pricing-card ${tier.highlighted ? 'popular-card' : ''}`}
              >
                {tier.highlighted && (
                  <div className="pricing-popular-ribbon">
                    <Sparkles size={13} />
                    <span>{tier.badge}</span>
                  </div>
                )}
                <div className="pricing-header">
                  <span className="pricing-target">{tier.tier}</span>
                  <h3 className="pricing-name">{tier.name}</h3>
                  <p className="pricing-desc">{tier.desc}</p>
                  <div className="pricing-cost">
                    <span className="price-amount">{tier.price}</span>
                    <span className="price-period">{tier.period}</span>
                  </div>
                  <div className="pricing-seat-badge">
                    <Users size={14} />
                    <span>{tier.headcount}</span>
                  </div>
                </div>

                <div className="pricing-divider"></div>

                <ul className="pricing-feature-list">
                  {tier.features.map((feat, fIdx) => (
                    <li key={fIdx}>
                      <CheckCircle2 size={16} className="pricing-check-icon" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>

                <div className="pricing-action">
                  <Link 
                    to={tier.ctaLink} 
                    className={`btn-pricing-cta ${tier.highlighted ? 'btn-pricing-highlighted' : 'btn-pricing-outline'}`}
                  >
                    <span>{tier.ctaText}</span>
                    <ArrowRight size={16} />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Customer Testimonials & Real Human Stories */}
      <section className="testimonials-section">
        <div className="container">
          <div className="section-head text-center">
            <div className="section-pill">
              <Award size={14} />
              <span>Customer Success</span>
            </div>
            <h2 className="section-title">Loved by HR Leaders & Employees Alike</h2>
            <p className="section-subtitle">
              Hear directly from companies who transformed their daily workplace culture with HREVIA-X.
            </p>
          </div>

          <div className="testimonials-grid">
            {TESTIMONIALS.map((t, idx) => (
              <div key={idx} className="testimonial-card">
                <div className="testimonial-stars">★★★★★</div>
                <p className="testimonial-quote">"{t.quote}"</p>
                <div className="testimonial-author-block">
                  <img src={t.avatar} alt={t.author} className="author-avatar" />
                  <div>
                    <h4 className="author-name">{t.author}</h4>
                    <p className="author-role">{t.role}</p>
                    <p className="author-company">{t.company}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ Accordion Section */}
      <section className="faq-section">
        <div className="container">
          <div className="section-head text-center">
            <div className="section-pill">
              <HelpCircle size={14} />
              <span>Frequently Asked Questions</span>
            </div>
            <h2 className="section-title">Everything You Need to Know</h2>
            <p className="section-subtitle">
              Have questions about security, hardware, or onboarding? Find answers below.
            </p>
          </div>

          <div className="faq-accordion-wrap">
            {FAQS.map((faq, idx) => (
              <div 
                key={idx} 
                className={`faq-item ${openFaq === idx ? 'open' : ''}`}
                onClick={() => toggleFaq(idx)}
              >
                <div className="faq-question">
                  <span>{faq.q}</span>
                  <ChevronRight size={18} className="faq-arrow" />
                </div>
                {openFaq === idx && (
                  <div className="faq-answer">
                    <p>{faq.a}</p>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Bottom CTA Banner */}
      <section className="bottom-cta-section">
        <div className="container">
          <div className="bottom-cta-box">
            <h2>Ready to Elevate Your Company's People Operations?</h2>
            <p>Join 500+ enterprises who upgraded to intelligent contactless attendance, automated payroll, and happy employees.</p>
            <div className="bottom-cta-buttons">
              <Link to="/contact" className="btn-bottom-primary">
                <span>Schedule a 30-Min Demo</span>
                <ArrowRight size={17} />
              </Link>
              <Link to="/modules" className="btn-bottom-secondary">
                <span>View Full Modules List</span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Modern SaaS Footer */}
      <footer className="saas-footer">
        <div className="container">
          <div className="footer-top-row">
            <div className="footer-brand-col">
              <div className="footer-logo">
                <ShieldCheck size={22} className="footer-logo-icon" />
                <span>HREVIA-X</span>
              </div>
              <p className="footer-tagline">
                Next-generation intelligent HRMS and workforce telemetry platform built for forward-thinking enterprises.
              </p>
            </div>
            <div className="footer-links-group">
              <div className="footer-col">
                <h4>Platform</h4>
                <ul>
                  <li><Link to="/modules">Core Modules</Link></li>
                  <li><a href="#features">Smart Attendance</a></li>
                  <li><a href="#features">Dual-Rate Overtime</a></li>
                  <li><a href="#pricing">Pricing Plans</a></li>
                </ul>
              </div>
              <div className="footer-col">
                <h4>Company</h4>
                <ul>
                  <li><Link to="/about">About Us</Link></li>
                  <li><Link to="/contact">Book Demo</Link></li>
                  <li><Link to="/login">Employee Login</Link></li>
                </ul>
              </div>
              <div className="footer-col">
                <h4>Compliance & Security</h4>
                <ul>
                  <li><span>Row-Level Multi-Tenant</span></li>
                  <li><span>128-d Encrypted Biometrics</span></li>
                  <li><span>TLS 1.3 Transport</span></li>
                </ul>
              </div>
            </div>
          </div>
          <div className="footer-bottom-row">
            <p>© {new Date().getFullYear()} HREVIA-X. All rights reserved.</p>
            <p className="footer-notice">Designed with human care for productive and happy workplaces.</p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Landing;
