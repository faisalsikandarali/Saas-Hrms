import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { nodeApi } from '../../services/api';
import { 
  Bot, 
  Sparkles, 
  Send, 
  X, 
  Minimize2, 
  Maximize2, 
  Trash2, 
  User, 
  ShieldCheck, 
  AlertCircle,
  Clock,
  Calendar,
  DollarSign,
  Users,
  ShieldAlert,
  ArrowRight,
  PhoneCall,
  LogIn,
  Layers,
  HelpCircle
} from 'lucide-react';

// Preset Comprehensive Knowledge Base for Guests & Potential Clients (0 Quota Consumption)
const GUEST_PRESETS = {
  pricing: {
    label: "💼 Pricing & Packages",
    question: "HREVIA-X ki pricing aur subscription packages kya hain?",
    reply: `💼 **HREVIA-X B2B SaaS Subscription Plans:**

1. 🥉 **Starter Plan (Small Business / Startups)**
   • **Price:** PKR 5,000 – 8,000 / month
   • **Capacity:** Up to 50 active employee seats
   • **Included:** Contactless AI Biometric Attendance, Core HR Directory, Leave Tracking, Dynamic Payroll Calculation.

2. 🥈 **Growth Plan (Growing Enterprises)**
   • **Price:** PKR 12,000 – 18,000 / month
   • **Capacity:** 51 – 200 employee seats
   • **Included:** All Starter features + Smart Dual-Rate Overtime Engine (1.5×/2.0×), Multi-Shift Management, Executive Analytics, Exportable Telemetry.

3. 🥇 **Enterprise Plan (Large Corporations)**
   • **Price:** PKR 25,000+ / month (Customized SLA)
   • **Capacity:** 200+ employee seats
   • **Included:** Dedicated Support, Custom integrations, Priority deployment, On-Premise LAN mode support.

💡 *Aap apni company ke liye abhi live personalized demo book kar saktay hain!*`,
    actions: ['book_demo', 'login', 'contact']
  },

  features: {
    label: "⚡ Features & AI Vision",
    question: "HREVIA-X ke core modules aur AI face attendance kaise kaam karti hai?",
    reply: `⚡ **HREVIA-X Core Enterprise Modules:**

• 📸 **AI Biometric Face Attendance:** 
  Standard webcams ya mobile cameras ke zariye sub-second contactless clock-in/out. dlib 68-landmarks aur 128-d ResNet facial encoding vectors ke sath 99.3% accuracy.

• ⏱️ **Smart Overtime Engine:** 
  Regular OT (1.5× rate pehlay 2 ghantay) aur Double OT (2.0× rate 2 ghanton ke baad) automatic payroll calculation mein sync hoti hai.

• 🌴 **2-Tier Leave Approval Hierarchy:** 
  Employee request submit karta hai → Department Manager (L1 Approval) → HR Manager (L2 Final Decision) with instant calendar sync.

• 💰 **Automated PDF Payslip Generation:** 
  Gross to Net salary calculation client-side jsPDF engine se bina server round-trip ke 3 second mein generate hoti hai.

• 📊 **Interactive Role-Based Telemetry:** 
  CEO, HR Manager, Department Manager, aur Employee ke liye custom role-aware analytics dashboards.`,
    actions: ['book_demo', 'login']
  },

  privacy: {
    label: "🛡️ Privacy Policy & Security",
    question: "HREVIA-X ki Privacy Policy, Biometric Security aur Data Protection kya hai?",
    reply: `🛡️ **Comprehensive Security & Privacy Standards:**

1. 🔒 **Multi-Tenant Row-Level Isolation:**
   Har company ka data bilkul alag rehta hai aur database mein \`organization: ObjectId\` foreign key se strictly isolate hota hai. Ek tenant doosre ka data kisi surat nahi dekh sakta.

2. 👤 **Biometric Privacy Safeguard:**
   Hum raw facial photos database mein store NAHI karte. Sirf 128-dimensional encrypted mathematical vectors save hote hain jo reverse-engineer nahi kiye ja saktay.

3. 🔑 **Zero-Credential AI Exposure:**
   AI Assistant ko kisi user ka password ya sensitive tokens kabhi pass nahi kiye jaate (\`.select('-password')\` query level protection).

4. 📜 **Audit Trail & Accountability:**
   Har critical action (payroll approval, salary change, leave decision) audit log mein actor ID aur timestamp ke sath immutably record hoti hai.

5. 🌐 **Encrypted Transport:**
   TLS 1.3 encryption client-to-server aur bcrypt (cost factor 12) for secure password hashing.`,
    actions: ['book_demo', 'login']
  },

  contact: {
    label: "📞 Contact Sales & Office",
    question: "Sales team se rabta kaise karein ya product demo kaise schedule hoga?",
    reply: `📞 **HREVIA-X Sales & Support Contact Details:**

• 📧 **Email:** sales@hrevia.com | support@hrevia.com
• 🏢 **HQ / Base:** Department of Computer Science, Government College University Faisalabad (GCUF)
• 🕒 **Support Hours:** Monday – Saturday, 9:00 AM – 6:00 PM (PKT)
• 🚀 **Direct Demo:** Neeche diye gaye **"Request Demo"** button par click karke apna demo form foran submit karein!`,
    actions: ['book_demo', 'login']
  }
};

const AICopilotWidget = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [isOpen, setIsOpen] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  const [inputMessage, setInputMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [aiStatus, setAiStatus] = useState(null);
  
  const getInitialGreeting = () => {
    if (!user) {
      return `Assalam-o-Alaikum! Welcome to HREVIA-X. Main EVIA-X hoon, aapka virtual AI assistant. 
      
Aap humari Pricing, AI Biometric Attendance, Privacy Policy, ya Features ke baare mein jaan saktay hain. Neeche diye gaye quick buttons par click karein ya apna sawaal type karein!`;
    }
    return `Assalam-o-Alaikum ${user.name || ''}! Main EVIA-X hoon. Main aapke attendance records, leave balances, aur HR queries mein madad kar sakta hoon. Mujhse Roman Urdu ya English mein poochhein!`;
  };

  const [messages, setMessages] = useState([
    {
      id: 'welcome',
      role: 'assistant',
      content: getInitialGreeting(),
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      actions: !user ? ['book_demo', 'login'] : null
    }
  ]);

  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    if (isOpen && !isMinimized) {
      scrollToBottom();
    }
  }, [messages, isOpen, isMinimized]);

  // Fetch AI status on mount
  useEffect(() => {
    if (user) {
      nodeApi.get('/api/ai/status')
        .then(res => setAiStatus(res.data))
        .catch(err => console.log('AI status ping error (silenced):', err.message));
    }
  }, [user]);

  // Dynamic suggestion chips based on user role
  const isPrivileged = user && ['hr_manager', 'super_admin', 'ceo_analytics', 'dept_manager'].includes(user.role);

  const suggestionChips = isPrivileged ? [
    { label: "Today's attendance snapshot", text: "Today how many employees are present and absent?", icon: Clock },
    { label: "Pending leave requests", text: "How many pending leave requests are waiting for approval?", icon: Calendar },
    { label: "Employee attendance check", text: "Ali Raza ne is month kitne din check-in kiya aur late kitna hai?", icon: User },
    { label: "Workforce overview", text: "Company mein total active employees aur departments kitne hain?", icon: Users }
  ] : user ? [
    { label: "Mera attendance record", text: "Mera pichle 30 din ka attendance record aur late days kitne hain?", icon: Clock },
    { label: "Meri remaining leaves", text: "Meri remaining annual aur sick leaves kitni bachi hain?", icon: Calendar },
    { label: "Mera salary overview", text: "Mera current basic salary aur allowances ka breakdown batao.", icon: DollarSign },
    { label: "Leave policy", text: "Annual aur casual leave policy kya hai?", icon: Sparkles }
  ] : [
    { label: "💼 Pricing & Packages", key: 'pricing', icon: DollarSign },
    { label: "⚡ Core Features & AI", key: 'features', icon: Sparkles },
    { label: "🛡️ Privacy Policy", key: 'privacy', icon: ShieldCheck },
    { label: "📞 Contact Sales", key: 'contact', icon: PhoneCall }
  ];

  const handlePresetClick = (presetKey) => {
    const preset = GUEST_PRESETS[presetKey];
    if (!preset) return;

    // Add user question message
    const userMsg = {
      id: Date.now().toString(),
      role: 'user',
      content: preset.question,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    // Add instant bot response with action buttons (0 API Quota Used!)
    const botMsg = {
      id: (Date.now() + 1).toString(),
      role: 'assistant',
      content: preset.reply,
      actions: preset.actions,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages(prev => [...prev, userMsg, botMsg]);
  };

  const handleSendMessage = async (customText = null) => {
    const textToSend = customText || inputMessage;
    if (!textToSend.trim() || isLoading) return;

    const userMessage = {
      id: Date.now().toString(),
      role: 'user',
      content: textToSend.trim(),
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages(prev => [...prev, userMessage]);
    setInputMessage('');
    setIsLoading(true);

    // If guest user, check if asking about pricing, demo, contact, or privacy
    if (!user) {
      setTimeout(() => {
        const lower = textToSend.toLowerCase();
        let matchedPreset = null;
        if (lower.includes('price') || lower.includes('cost') || lower.includes('package') || lower.includes('kharcha')) {
          matchedPreset = GUEST_PRESETS.pricing;
        } else if (lower.includes('feature') || lower.includes('biometric') || lower.includes('attendance') || lower.includes('face')) {
          matchedPreset = GUEST_PRESETS.features;
        } else if (lower.includes('privacy') || lower.includes('security') || lower.includes('safe') || lower.includes('policy')) {
          matchedPreset = GUEST_PRESETS.privacy;
        } else if (lower.includes('contact') || lower.includes('call') || lower.includes('email') || lower.includes('support')) {
          matchedPreset = GUEST_PRESETS.contact;
        }

        if (matchedPreset) {
          setMessages(prev => [...prev, {
            id: (Date.now() + 1).toString(),
            role: 'assistant',
            content: matchedPreset.reply,
            actions: matchedPreset.actions,
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
          }]);
        } else {
          setMessages(prev => [...prev, {
            id: (Date.now() + 1).toString(),
            role: 'assistant',
            content: `Aap filhal Guest mode mein hain. HREVIA HRMS ke live records (attendance, leaves, salary) check karne ke liye baraye meherbani **Login** karein, ya company onboarding ke liye **Book a Demo** select karein!`,
            actions: ['book_demo', 'login'],
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
          }]);
        }
        setIsLoading(false);
      }, 400);
      return;
    }

    try {
      // Build history payload (last 6 messages)
      const history = messages.slice(-6).map(m => ({
        role: m.role,
        content: m.content
      }));

      const response = await nodeApi.post('/api/ai/chat', {
        message: textToSend.trim(),
        history
      });

      if (response.data && response.data.success) {
        const botMessage = {
          id: (Date.now() + 1).toString(),
          role: 'assistant',
          content: response.data.reply,
          toolUsed: response.data.toolUsed,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        };
        setMessages(prev => [...prev, botMessage]);
      } else {
        throw new Error(response.data?.error || "AI response error");
      }
    } catch (error) {
      console.error('Chat error:', error);
      const errorMessage = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        isError: true,
        content: error.response?.data?.error || "Maaf kijiye, response lane mein masla hua. Please check internet connection ya dobara koshish karein.",
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const clearChat = () => {
    setMessages([
      {
        id: 'welcome-reset',
        role: 'assistant',
        content: getInitialGreeting(),
        actions: !user ? ['book_demo', 'login'] : null,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }
    ]);
  };

  const executeAction = (actionKey) => {
    if (actionKey === 'book_demo' || actionKey === 'contact') {
      setIsOpen(false);
      navigate('/contact');
    } else if (actionKey === 'login') {
      setIsOpen(false);
      navigate('/login');
    }
  };

  return (
    <div className="fixed bottom-6 right-6 z-[99999] font-sans">
      {/* Floating Toggle Button */}
      {!isOpen && (
        <button
          onClick={() => { setIsOpen(true); setIsMinimized(false); }}
          className="group relative flex items-center gap-2.5 bg-gradient-to-r from-blue-700 via-indigo-600 to-blue-800 text-white px-4 py-3.5 rounded-full shadow-2xl hover:shadow-blue-500/50 hover:scale-105 active:scale-95 transition-all duration-300 border border-blue-400/40"
          title="Open EVIA-X"
        >
          <div className="relative">
            <Bot className="w-6 h-6 animate-pulse" />
            <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-green-400 rounded-full ring-2 ring-white"></span>
          </div>
          <div className="flex flex-col text-left">
            <span className="font-bold text-sm tracking-wide leading-none">EVIA-X</span>
            <span className="text-[10px] text-blue-200 font-medium">AI HR Copilot</span>
          </div>
          <Sparkles className="w-4 h-4 text-amber-300 group-hover:rotate-12 transition-transform ml-0.5" />
        </button>
      )}

      {/* Chat Window Modal */}
      {isOpen && (
        <div 
          className={`flex flex-col bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden transition-all duration-300 ease-in-out ${
            isMinimized 
              ? 'w-80 h-16' 
              : 'w-[94vw] sm:w-[460px] md:w-[480px] h-[640px] max-h-[88vh]'
          }`}
        >
          {/* Header */}
          <div className="bg-gradient-to-r from-blue-900 via-blue-800 to-indigo-900 text-white px-4 py-3.5 flex items-center justify-between select-none shadow-md">
            <div className="flex items-center gap-3">
              <div className="relative p-2 bg-white/10 rounded-xl backdrop-blur-sm border border-white/20">
                <Bot className="w-5 h-5 text-blue-200" />
                <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 bg-emerald-400 rounded-full ring-2 ring-blue-900"></span>
              </div>
              <div>
                <div className="flex items-center gap-1.5">
                  <h3 className="font-bold text-sm tracking-tight text-white">EVIA-X</h3>
                  <span className="bg-blue-400/20 text-blue-200 border border-blue-300/30 text-[10px] uppercase font-semibold px-1.5 py-0.5 rounded">
                    AI Copilot
                  </span>
                </div>
                <div className="flex items-center gap-1.5 text-[11px] text-blue-200/80">
                  <ShieldCheck className="w-3 h-3 text-emerald-400" />
                  <span>{user ? `Role: ${user.role?.replace('_', ' ').toUpperCase()}` : 'Guest Visitor'}</span>
                  {user && aiStatus?.configuredKeys > 1 && (
                    <span className="bg-emerald-500/20 text-emerald-300 px-1 rounded text-[9px] font-mono">
                      {aiStatus.configuredKeys} Keys Pool
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* Header Action Buttons */}
            <div className="flex items-center gap-1">
              <button
                onClick={clearChat}
                className="p-1.5 text-blue-200/70 hover:text-white hover:bg-white/10 rounded-lg transition-colors"
                title="Clear Chat History"
              >
                <Trash2 className="w-4 h-4" />
              </button>
              <button
                onClick={() => setIsMinimized(!isMinimized)}
                className="p-1.5 text-blue-200/70 hover:text-white hover:bg-white/10 rounded-lg transition-colors"
                title={isMinimized ? "Maximize" : "Minimize"}
              >
                {isMinimized ? <Maximize2 className="w-4 h-4" /> : <Minimize2 className="w-4 h-4" />}
              </button>
              <button
                onClick={() => setIsOpen(false)}
                className="p-1.5 text-blue-200/70 hover:text-white hover:bg-red-500/20 rounded-lg transition-colors"
                title="Close"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Main Body (hidden when minimized) */}
          {!isMinimized && (
            <>
              {/* Messages Container */}
              <div className="flex-1 overflow-y-auto p-4 space-y-3.5 bg-slate-50/70">
                {messages.map((msg) => (
                  <div
                    key={msg.id}
                    className={`flex items-start gap-2.5 ${
                      msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'
                    }`}
                  >
                    {/* Avatar */}
                    <div
                      className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold shadow-sm ${
                        msg.role === 'user'
                          ? 'bg-blue-600 text-white'
                          : msg.isError
                          ? 'bg-red-100 text-red-600'
                          : 'bg-indigo-100 text-indigo-700 border border-indigo-200'
                      }`}
                    >
                      {msg.role === 'user' ? (
                        <User className="w-4 h-4" />
                      ) : msg.isError ? (
                        <AlertCircle className="w-4 h-4" />
                      ) : (
                        <Bot className="w-4 h-4" />
                      )}
                    </div>

                    {/* Message Bubble */}
                    <div
                      className={`max-w-[85%] px-3.5 py-2.5 rounded-2xl text-xs sm:text-sm leading-relaxed shadow-sm ${
                        msg.role === 'user'
                          ? 'bg-gradient-to-r from-blue-700 to-indigo-600 text-white rounded-tr-none'
                          : msg.isError
                          ? 'bg-red-50 text-red-700 border border-red-200 rounded-tl-none'
                          : 'bg-white text-slate-800 border border-slate-200/80 rounded-tl-none'
                      }`}
                    >
                      <div className="whitespace-pre-wrap break-words">{msg.content}</div>

                      {/* Interactive Action Buttons attached to Bot message */}
                      {msg.actions && msg.actions.length > 0 && (
                        <div className="mt-3 pt-2.5 border-t border-slate-100 flex flex-wrap gap-2">
                          {msg.actions.includes('book_demo') && (
                            <button
                              onClick={() => executeAction('book_demo')}
                              className="flex items-center gap-1.5 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white text-[11px] font-semibold px-3 py-1.5 rounded-lg shadow-sm hover:shadow transition-all active:scale-95"
                            >
                              <Calendar className="w-3.5 h-3.5" />
                              <span>Book a Demo</span>
                              <ArrowRight className="w-3 h-3" />
                            </button>
                          )}
                          {msg.actions.includes('login') && (
                            <button
                              onClick={() => executeAction('login')}
                              className="flex items-center gap-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-[11px] font-semibold px-3 py-1.5 rounded-lg border border-slate-300 transition-all active:scale-95"
                            >
                              <LogIn className="w-3.5 h-3.5" />
                              <span>Login Portal</span>
                            </button>
                          )}
                          {msg.actions.includes('contact') && (
                            <button
                              onClick={() => executeAction('contact')}
                              className="flex items-center gap-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 text-[11px] font-semibold px-3 py-1.5 rounded-lg border border-emerald-200 transition-all active:scale-95"
                            >
                              <PhoneCall className="w-3.5 h-3.5" />
                              <span>Contact Sales</span>
                            </button>
                          )}
                        </div>
                      )}
                      
                      <div
                        className={`text-[10px] mt-1.5 flex items-center justify-end gap-1 ${
                          msg.role === 'user' ? 'text-blue-100/70' : 'text-slate-400'
                        }`}
                      >
                        {msg.toolUsed && (
                          <span className="bg-slate-100 text-slate-600 px-1 py-0.2 rounded font-mono text-[9px] mr-auto border border-slate-200">
                            🔍 Live {msg.toolUsed.replace('get', '')}
                          </span>
                        )}
                        <span>{msg.timestamp}</span>
                      </div>
                    </div>
                  </div>
                ))}

                {/* Loading / Thinking Indicator */}
                {isLoading && (
                  <div className="flex items-start gap-2.5">
                    <div className="w-8 h-8 rounded-full bg-indigo-100 border border-indigo-200 flex items-center justify-center text-indigo-600">
                      <Bot className="w-4 h-4 animate-spin" />
                    </div>
                    <div className="bg-white border border-slate-200 px-3.5 py-2.5 rounded-2xl rounded-tl-none shadow-sm flex items-center gap-1.5">
                      <span className="w-2 h-2 bg-indigo-600 rounded-full animate-bounce"></span>
                      <span className="w-2 h-2 bg-indigo-600 rounded-full animate-bounce [animation-delay:0.2s]"></span>
                      <span className="w-2 h-2 bg-indigo-600 rounded-full animate-bounce [animation-delay:0.4s]"></span>
                      <span className="text-[11px] text-slate-500 ml-1.5">EVIA-X processing...</span>
                    </div>
                  </div>
                )}

                <div ref={messagesEndRef} />
              </div>

              {/* Quick Preset / Suggestion Chips Bar */}
              <div className="p-2.5 bg-white border-t border-slate-100">
                <div className="flex items-center justify-between mb-1.5 px-1">
                  <p className="text-[10px] uppercase tracking-wider font-semibold text-slate-400">
                    {!user ? "Client FAQ & Quick Selection" : "Suggested Quick Queries"}
                  </p>
                  {!user && (
                    <span className="text-[10px] text-emerald-600 font-medium flex items-center gap-0.5">
                      <Sparkles className="w-2.5 h-2.5" /> Instant Answers
                    </span>
                  )}
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {!user ? (
                    suggestionChips.map((chip, idx) => {
                      const IconComponent = chip.icon;
                      return (
                        <button
                          key={idx}
                          onClick={() => handlePresetClick(chip.key)}
                          className="flex items-center gap-1.5 text-[11px] font-medium bg-slate-50 hover:bg-blue-50 hover:text-blue-700 text-slate-700 px-3 py-1.5 rounded-full border border-slate-200 hover:border-blue-300 transition-all text-left shadow-sm active:scale-95"
                        >
                          <IconComponent className="w-3.5 h-3.5 text-blue-600" />
                          <span>{chip.label}</span>
                        </button>
                      );
                    })
                  ) : (
                    suggestionChips.map((chip, idx) => {
                      const IconComponent = chip.icon;
                      return (
                        <button
                          key={idx}
                          onClick={() => handleSendMessage(chip.text)}
                          className="flex items-center gap-1 text-[11px] bg-slate-100 hover:bg-blue-50 hover:text-blue-700 text-slate-600 px-2.5 py-1 rounded-full border border-slate-200 hover:border-blue-300 transition-all text-left"
                        >
                          <IconComponent className="w-3 h-3 text-slate-400" />
                          <span>{chip.label}</span>
                        </button>
                      );
                    })
                  )}
                </div>
              </div>

              {/* Chat Input Bar */}
              <div className="p-3 bg-white border-t border-slate-200">
                <form
                  onSubmit={(e) => { e.preventDefault(); handleSendMessage(); }}
                  className="flex items-center gap-2"
                >
                  <input
                    type="text"
                    value={inputMessage}
                    onChange={(e) => setInputMessage(e.target.value)}
                    onKeyDown={handleKeyDown}
                    placeholder={!user ? "Poochhein: Pricing, Features, ya Privacy..." : "Type in English or Roman Urdu..."}
                    disabled={isLoading}
                    className="flex-1 bg-slate-50 border border-slate-200 focus:border-blue-600 focus:bg-white text-slate-800 text-xs sm:text-sm rounded-xl px-3.5 py-2.5 outline-none transition-all placeholder:text-slate-400"
                  />
                  <button
                    type="submit"
                    disabled={!inputMessage.trim() || isLoading}
                    className="bg-blue-600 hover:bg-blue-700 disabled:bg-slate-200 disabled:text-slate-400 text-white p-2.5 rounded-xl transition-all shadow-sm flex items-center justify-center active:scale-95"
                    title="Send Message"
                  >
                    <Send className="w-4 h-4" />
                  </button>
                </form>

                {/* Bottom Quick Links for Guests */}
                <div className="flex items-center justify-between text-[10px] text-slate-400 mt-2 px-1">
                  {!user ? (
                    <div className="flex items-center gap-3 w-full justify-between">
                      <div className="flex items-center gap-2">
                        <button 
                          onClick={() => executeAction('book_demo')} 
                          className="text-blue-600 hover:underline font-semibold flex items-center gap-0.5"
                        >
                          <Calendar className="w-2.5 h-2.5" /> Book Demo
                        </button>
                        <span>•</span>
                        <button 
                          onClick={() => executeAction('login')} 
                          className="text-slate-600 hover:underline font-semibold flex items-center gap-0.5"
                        >
                          <LogIn className="w-2.5 h-2.5" /> Login Portal
                        </button>
                      </div>
                      <span className="text-slate-400 text-[9px]">0 Quota • Instant Sales Bot</span>
                    </div>
                  ) : (
                    <>
                      <span>🔒 End-to-end multi-tenant security</span>
                      <span>Shift + Enter for new line</span>
                    </>
                  )}
                </div>
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
};

export default AICopilotWidget;
