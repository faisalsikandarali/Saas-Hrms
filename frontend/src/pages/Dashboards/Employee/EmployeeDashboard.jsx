import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../../context/AuthContext';
import NotificationBell from '../../../components/NotificationBell';
import ProfessionalLoader from '../../../components/ProfessionalLoader';
import { pdfService } from '../../../services/pdfService';
import {
  LineChart,
  Line,
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer
} from 'recharts';
import './EmployeeDashboard.css';

const EmployeeDashboard = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('overview');
  const [sidebarOpen, setSidebarOpen] = useState(true);

  // Leave application state
  const [showLeaveModal, setShowLeaveModal] = useState(false);
  const [leaveTypes, setLeaveTypes] = useState([]);
  const [leaveFormData, setLeaveFormData] = useState({
    leaveTypeId: '',
    startDate: '',
    endDate: '',
    reason: '',
    notes: '',
    emergencyContact: '',
    handover: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Payslip view state
  const [showPayslipModal, setShowPayslipModal] = useState(false);
  const [selectedPayslip, setSelectedPayslip] = useState(null);

  // Performance data state
  const [performanceData, setPerformanceData] = useState({
    reviews: [],
    goals: [],
    kpis: [],
    feedback: []
  });

  // Attendance data state
  const [attendanceData, setAttendanceData] = useState({
    records: [],
    summary: null,
    selectedMonth: new Date().toISOString().slice(0, 7), // Format: YYYY-MM
    todayAttendance: null
  });

  // Overall loading state
  const [isInitialLoading, setIsInitialLoading] = useState(true);

  // Check-in/Check-out state
  const [checkInTime, setCheckInTime] = useState(null);
  const [isCheckedIn, setIsCheckedIn] = useState(false);

  // Format date to mm/dd/yyyy
  const formatDateForDisplay = (dateString) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const year = date.getFullYear();
    return `${month}/${day}/${year}`;
  };

  // Format date from mm/dd/yyyy to YYYY-MM-DD for API
  const formatDateForAPI = (dateString) => {
    if (!dateString) return '';
    const [month, day, year] = dateString.split('/');
    return `${year}-${month}-${day}`;
  };

  const allMenuItems = [
    { id: 'overview', icon: 'fas fa-chart-line', label: 'Overview', roles: ['employee'] },
    { id: 'profile', icon: 'fas fa-user', label: 'My Profile', roles: ['employee'] },
    { id: 'attendance', icon: 'fas fa-clock', label: 'My Attendance', roles: ['employee'] },
    { id: 'face-registration', icon: 'fas fa-camera', label: 'Face Registration', link: '/face-registration', roles: ['super_admin', 'hr_manager', 'dept_manager', 'employee'] },
    { id: 'leave', icon: 'fas fa-calendar-alt', label: 'Leave Requests', roles: ['employee'] },
    { id: 'payslips', icon: 'fas fa-file-invoice-dollar', label: 'My Payslips', roles: ['employee'] },
    { id: 'performance', icon: 'fas fa-chart-bar', label: 'My Performance', roles: ['employee'] },
    { id: 'documents', icon: 'fas fa-folder', label: 'Documents', link: '/documents', roles: ['super_admin', 'hr_manager', 'dept_manager', 'payroll_finance', 'employee', 'ceo_analytics'] },
    { id: 'notifications', icon: 'fas fa-bell', label: 'Notifications', link: '/notifications', roles: ['super_admin', 'hr_manager', 'dept_manager', 'payroll_finance', 'employee', 'ceo_analytics'] },
    { id: 'settings', icon: 'fas fa-cog', label: 'Settings', roles: ['super_admin', 'hr_manager', 'dept_manager', 'payroll_finance', 'employee', 'ceo_analytics'] },
  ];

  const menuItems = allMenuItems.filter(item => item.roles.includes(user?.role));

  const stats = [
    { icon: 'fas fa-calendar-check', label: 'Present This Month', value: '18', color: '#4285f4', trend: '+12%' },
    { icon: 'fas fa-calendar-times', label: 'Absent This Month', value: '2', color: '#ea4335', trend: '-5%' },
    { icon: 'fas fa-clock', label: 'Total Hours', value: '144h', color: '#34a853', trend: '+8%' },
    { icon: 'fas fa-file-invoice-dollar', label: 'Net Salary', value: '$4,425', color: '#fbbc05', trend: '+3%' },
  ];

  // Chart data
  const attendanceChartData = [
    { month: 'Jan', present: 20, absent: 2, late: 1 },
    { month: 'Feb', present: 18, absent: 3, late: 2 },
    { month: 'Mar', present: 22, absent: 1, late: 0 },
    { month: 'Apr', present: 19, absent: 2, late: 1 },
    { month: 'May', present: 21, absent: 1, late: 1 },
    { month: 'Jun', present: 18, absent: 2, late: 2 },
  ];

  const hoursData = [
    { week: 'Week 1', hours: 42 },
    { week: 'Week 2', hours: 38 },
    { week: 'Week 3', hours: 45 },
    { week: 'Week 4', hours: 40 },
  ];

  const leaveBalanceData = [
    { name: 'Annual', value: 15, total: 20 },
    { name: 'Sick', value: 8, total: 10 },
    { name: 'Personal', value: 5, total: 5 },
  ];

  const recentActivities = [
    { id: 1, text: 'Attendance marked for today', time: '2 hours ago', icon: '📅', color: '#4285f4' },
    { id: 2, text: 'January 2024 payslip generated', time: '1 day ago', icon: '💰', color: '#34a853' },
    { id: 3, text: 'Leave request approved (Feb 15-20)', time: '3 days ago', icon: '✅', color: '#2ecc71' },
    { id: 4, text: 'Performance review completed', time: '5 days ago', icon: '📊', color: '#9b59b6' },
    { id: 5, text: 'Training module completed', time: '1 week ago', icon: '🎓', color: '#e67e22' },
  ];

  const handleDownloadPayslip = (payslipData) => {
    const employeeData = {
      name: 'John Doe',
      employeeId: 'EMP001',
      department: 'IT Department',
      position: 'Senior Developer'
    };
    
    pdfService.generatePayslipPDF(employeeData, payslipData);
  };

  // Leave application functions
  const fetchLeaveTypes = async () => {
    try {
      const token = localStorage.getItem('token');
      // Get leave types without organization filter for employees
      const response = await fetch('http://localhost:5000/api/leave/types?status=active', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      const data = await response.json();
      
      console.log('Leave Types Response:', data);
      
      if (data.success && data.data.leaveTypes) {
        setLeaveTypes(data.data.leaveTypes);
      } else {
        // If no leave types from API, add default ones
        setLeaveTypes([
          { _id: '1', name: 'Annual Leave', code: 'AL' },
          { _id: '2', name: 'Sick Leave', code: 'SL' },
          { _id: '3', name: 'Personal Leave', code: 'PL' },
          { _id: '4', name: 'Maternity Leave', code: 'ML' },
          { _id: '5', name: 'Paternity Leave', code: 'PT' }
        ]);
      }
    } catch (error) {
      console.error('Error fetching leave types:', error);
      // Add default leave types on error
      setLeaveTypes([
        { _id: '1', name: 'Annual Leave', code: 'AL' },
        { _id: '2', name: 'Sick Leave', code: 'SL' },
        { _id: '3', name: 'Personal Leave', code: 'PL' },
        { _id: '4', name: 'Maternity Leave', code: 'ML' },
        { _id: '5', name: 'Paternity Leave', code: 'PT' }
      ]);
    }
  };

  const handleLeaveModalOpen = () => {
    setShowLeaveModal(true);
    fetchLeaveTypes();
    setError('');
    setSuccess('');
  };

  const handleLeaveModalClose = () => {
    setShowLeaveModal(false);
    setLeaveFormData({
      leaveTypeId: '',
      startDate: '',
      endDate: '',
      reason: '',
      notes: '',
      emergencyContact: '',
      handover: ''
    });
    setError('');
    setSuccess('');
  };

  const handleLeaveInputChange = (e) => {
    const { name, value } = e.target;
    setLeaveFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleDateInputChange = (e) => {
    const { name, value } = e.target;
    // Convert mm/dd/yyyy to YYYY-MM-DD for internal storage
    const apiDate = formatDateForAPI(value);
    setLeaveFormData(prev => ({
      ...prev,
      [name]: apiDate
    }));
  };

  const handleLeaveSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const token = localStorage.getItem('token');
      
      // Prepare form data for API
      const submitData = {
        employeeId: user?.userId,
        leaveTypeId: leaveFormData.leaveTypeId,
        startDate: leaveFormData.startDate,
        endDate: leaveFormData.endDate,
        reason: leaveFormData.reason,
        notes: leaveFormData.notes,
        emergencyContact: leaveFormData.emergencyContact,
        handover: leaveFormData.handover
      };

      console.log('Submitting leave application:', submitData);

      const response = await fetch('http://localhost:5000/api/leave', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(submitData)
      });

      const data = await response.json();
      console.log('Leave application response:', data);

      if (data.success) {
        setSuccess('Leave application submitted successfully!');
        setTimeout(() => {
          handleLeaveModalClose();
          setSuccess('');
        }, 2000);
      } else {
        setError(data.error || 'Failed to submit leave application');
      }
    } catch (error) {
      console.error('Leave submission error:', error);
      setError('Failed to submit leave application. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // Payslip view functions
  const handleViewPayslip = (payslipData) => {
    setSelectedPayslip(payslipData);
    setShowPayslipModal(true);
  };

  const handlePayslipModalClose = () => {
    setShowPayslipModal(false);
    setSelectedPayslip(null);
  };

  // Fetch performance data from backend
  const fetchPerformanceData = async () => {
    try {
      const token = localStorage.getItem('token');
      
      // Fetch performance reviews
      const reviewsResponse = await fetch('http://localhost:5000/api/performance/reviews', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      
      // Fetch goals
      const goalsResponse = await fetch('http://localhost:5000/api/performance/goals', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      
      // Fetch KPIs
      const kpisResponse = await fetch('http://localhost:5000/api/performance/kpis', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      
      // Fetch feedback
      const feedbackResponse = await fetch('http://localhost:5000/api/performance/feedback', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      const reviewsData = reviewsResponse.ok ? await reviewsResponse.json() : [];
      const goalsData = goalsResponse.ok ? await goalsResponse.json() : [];
      const kpisData = kpisResponse.ok ? await kpisResponse.json() : [];
      const feedbackData = feedbackResponse.ok ? await feedbackResponse.json() : [];

      setPerformanceData({
        reviews: reviewsData.data || reviewsData || [],
        goals: goalsData.data || goalsData || [],
        kpis: kpisData.data || kpisData || [],
        feedback: feedbackData.data || feedbackData || []
      });
    } catch (error) {
      console.error('Error fetching performance data:', error);
      setPerformanceData(prev => ({
        ...prev,
        reviews: [],
        goals: [],
        kpis: [],
        feedback: []
      }));
    }
  };

  // Fetch performance data when performance tab is active
  useEffect(() => {
    if (activeTab === 'performance') {
      fetchPerformanceData();
    }
  }, [activeTab]);

  // Fetch attendance data from backend
  const fetchAttendanceData = async (month = null) => {
    const selectedMonth = month || attendanceData.selectedMonth;
    
    try {
      const token = localStorage.getItem('token');
      
      // Fetch attendance records
      const recordsResponse = await fetch(`http://localhost:5000/api/attendance?month=${selectedMonth}`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      
      // Fetch monthly report
      const reportResponse = await fetch(`http://localhost:5000/api/attendance/reports/monthly?month=${selectedMonth}`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      // Fetch today's attendance
      const todayResponse = await fetch('http://localhost:5000/api/attendance/reports/daily', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      const recordsData = recordsResponse.ok ? await recordsResponse.json() : [];
      const reportData = reportResponse.ok ? await reportResponse.json() : null;
      const todayData = todayResponse.ok ? await todayResponse.json() : null;

      setAttendanceData({
        records: recordsData.data || recordsData || [],
        summary: reportData || null,
        selectedMonth,
        todayAttendance: todayData || null
      });

      // Set check-in/out state based on today's attendance
      if (todayData && todayData.checkIn && !todayData.checkOut) {
        setCheckInTime(todayData.checkIn);
        setIsCheckedIn(true);
      } else {
        setCheckInTime(null);
        setIsCheckedIn(false);
      }
    } catch (error) {
      console.error('Error fetching attendance data:', error);
      setAttendanceData(prev => ({
        ...prev,
        records: [],
        summary: null,
        todayAttendance: null
      }));
    }
  };

  // Handle Check-in
  const handleCheckIn = async () => {
    try {
      const token = localStorage.getItem('token');
      
      console.log('Attempting check-in...');
      const response = await fetch('http://localhost:5000/api/attendance/check-in', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          location: 'office',
          device: navigator.userAgent,
          method: 'manual',
          notes: 'Check-in from dashboard'
        })
      });

      console.log('Response status:', response.status);
      const data = await response.json();
      console.log('Response data:', data);

      if (data && data.success) {
        setCheckInTime(data.data.checkIn);
        setIsCheckedIn(true);
        alert('Checked in successfully at ' + new Date(data.data.checkIn).toLocaleTimeString());
        // Refresh attendance data
        fetchAttendanceData();
      } else {
        alert('Check-in failed: ' + (data?.error || 'Unknown error'));
      }
    } catch (error) {
      console.error('Check-in error:', error);
      alert('Check-in failed: ' + error.message);
    }
  };

  // Handle Check-out
  const handleCheckOut = async () => {
    try {
      const token = localStorage.getItem('token');
      
      console.log('Attempting check-out...');
      const response = await fetch('http://localhost:5000/api/attendance/check-out', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          location: 'office',
          device: navigator.userAgent,
          method: 'manual',
          notes: 'Check-out from dashboard'
        })
      });

      console.log('Response status:', response.status);
      const data = await response.json();
      console.log('Response data:', data);

      if (data && data.success) {
        setCheckInTime(null);
        setIsCheckedIn(false);
        alert('Checked out successfully at ' + new Date(data.data.checkOut).toLocaleTimeString());
        // Refresh attendance data
        fetchAttendanceData();
      } else {
        alert('Check-out failed: ' + (data?.error || 'Unknown error'));
      }
    } catch (error) {
      console.error('Check-out error:', error);
      alert('Check-out failed: ' + error.message);
    }
  };

  // Handle month change
  const handleMonthChange = (e) => {
    const month = e.target.value;
    setAttendanceData(prev => ({ ...prev, selectedMonth: month }));
    fetchAttendanceData(month);
  };

  // Fetch attendance data when attendance tab is active
  useEffect(() => {
    if (activeTab === 'attendance') {
      fetchAttendanceData();
    }
  }, [activeTab]);

  // Set initial loading to false after minimum duration
  useEffect(() => {
    const timer = setTimeout(() => {
      setIsInitialLoading(false);
    }, 1000);
    
    return () => clearTimeout(timer);
  }, []);

  const renderContent = () => {
    switch (activeTab) {
      case 'overview':
        return (
          <div className="dashboard-content">
            <div className="modern-dashboard">
              {/* Welcome Section */}
              <div className="welcome-section">
                <div className="welcome-card-modern">
                  <div className="welcome-avatar-modern">
                    <i className="fas fa-user"></i>
                  </div>
                  <div className="welcome-info-modern">
                    <h1>Welcome back, John!</h1>
                    <p>Senior Developer • IT Department</p>
                    <div className="welcome-badges">
                      <span className="badge-modern">EMP001</span>
                      <span className="badge-modern status">Active</span>
                    </div>
                  </div>
                  <div className="welcome-date">
                    <p>{new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>
                  </div>
                  <div className="attendance-actions">
                    {isCheckedIn ? (
                      <button 
                        className="check-out-btn-modern"
                        onClick={handleCheckOut}
                      >
                        <i className="fas fa-sign-out-alt"></i>
                        <span>Check Out</span>
                        <span className="check-time">{checkInTime ? new Date(checkInTime).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }) : ''}</span>
                      </button>
                    ) : (
                      <button 
                        className="check-in-btn-modern"
                        onClick={handleCheckIn}
                      >
                        <i className="fas fa-sign-in-alt"></i>
                        <span>Check In</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>

              {/* Modern Stats Grid */}
              <div className="stats-grid-modern">
                {stats.map((stat, index) => (
                  <div key={index} className="stat-card-modern" style={{ '--card-color': stat.color }}>
                    <div className="stat-header">
                      <div className="stat-icon-modern" style={{ backgroundColor: `${stat.color}15`, color: stat.color }}>
                        <i className={stat.icon}></i>
                      </div>
                      <span className="stat-trend" style={{ color: stat.trend.startsWith('+') ? '#34a853' : '#ea4335' }}>
                        {stat.trend}
                      </span>
                    </div>
                    <div className="stat-value-modern">{stat.value}</div>
                    <div className="stat-label-modern">{stat.label}</div>
                  </div>
                ))}
              </div>

              {/* Charts Section */}
              <div className="charts-section">
                <div className="chart-card">
                  <div className="chart-header">
                    <h3>Attendance Overview</h3>
                    <select className="chart-filter">
                      <option>Last 6 Months</option>
                      <option>Last Year</option>
                    </select>
                  </div>
                  <ResponsiveContainer width="100%" height={300}>
                    <AreaChart data={attendanceChartData}>
                      <defs>
                        <linearGradient id="colorPresent" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#4285f4" stopOpacity={0.8}/>
                          <stop offset="95%" stopColor="#4285f4" stopOpacity={0}/>
                        </linearGradient>
                        <linearGradient id="colorAbsent" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#ea4335" stopOpacity={0.8}/>
                          <stop offset="95%" stopColor="#ea4335" stopOpacity={0}/>
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e0e0e0" />
                      <XAxis dataKey="month" stroke="#666" />
                      <YAxis stroke="#666" />
                      <Tooltip />
                      <Legend />
                      <Area type="monotone" dataKey="present" stroke="#4285f4" fillOpacity={1} fill="url(#colorPresent)" name="Present" />
                      <Area type="monotone" dataKey="absent" stroke="#ea4335" fillOpacity={1} fill="url(#colorAbsent)" name="Absent" />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>

                <div className="chart-card">
                  <div className="chart-header">
                    <h3>Weekly Hours</h3>
                    <select className="chart-filter">
                      <option>This Month</option>
                      <option>Last Month</option>
                    </select>
                  </div>
                  <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={hoursData}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e0e0e0" />
                      <XAxis dataKey="week" stroke="#666" />
                      <YAxis stroke="#666" />
                      <Tooltip />
                      <Bar dataKey="hours" fill="#34a853" radius={[8, 8, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Bottom Section */}
              <div className="bottom-section">
                {/* Leave Balance Chart */}
                <div className="chart-card half-width">
                  <div className="chart-header">
                    <h3>Leave Balance</h3>
                  </div>
                  <ResponsiveContainer width="100%" height={250}>
                    <PieChart>
                      <Pie
                        data={leaveBalanceData}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={80}
                        paddingAngle={5}
                        dataKey="value"
                      >
                        <Cell fill="#4285f4" />
                        <Cell fill="#34a853" />
                        <Cell fill="#fbbc05" />
                      </Pie>
                      <Tooltip />
                      <Legend />
                    </PieChart>
                  </ResponsiveContainer>
                  <div className="leave-legend">
                    {leaveBalanceData.map((item, index) => (
                      <div key={index} className="legend-item">
                        <span className="legend-dot" style={{ backgroundColor: ['#4285f4', '#34a853', '#fbbc05'][index] }}></span>
                        <span>{item.name}: {item.value}/{item.total}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Recent Activities */}
                <div className="activities-card half-width">
                  <div className="chart-header">
                    <h3>Recent Activities</h3>
                    <Link to="/notifications" className="view-all-link">View All</Link>
                  </div>
                  <div className="activities-timeline">
                    {recentActivities.map((activity) => (
                      <div key={activity.id} className="activity-item">
                        <div className="activity-icon" style={{ backgroundColor: `${activity.color}15`, color: activity.color }}>
                          {activity.icon}
                        </div>
                        <div className="activity-content">
                          <p className="activity-text">{activity.text}</p>
                          <span className="activity-time">{activity.time}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Quick Actions */}
              <div className="quick-actions-modern">
                <h3>Quick Actions</h3>
                <div className="actions-grid-modern">
                  <button className="action-card-modern" onClick={() => setActiveTab('leave')}>
                    <div className="action-icon-modern" style={{ backgroundColor: '#4285f415', color: '#4285f4' }}>
                      <i className="fas fa-calendar-plus"></i>
                    </div>
                    <span>Apply Leave</span>
                  </button>
                  <button className="action-card-modern" onClick={() => setActiveTab('attendance')}>
                    <div className="action-icon-modern" style={{ backgroundColor: '#34a85315', color: '#34a853' }}>
                      <i className="fas fa-clock"></i>
                    </div>
                    <span>View Attendance</span>
                  </button>
                  <button className="action-card-modern" onClick={() => setActiveTab('payslips')}>
                    <div className="action-icon-modern" style={{ backgroundColor: '#fbbc0515', color: '#fbbc05' }}>
                      <i className="fas fa-file-invoice-dollar"></i>
                    </div>
                    <span>View Payslips</span>
                  </button>
                  <button className="action-card-modern" onClick={() => setActiveTab('documents')}>
                    <div className="action-icon-modern" style={{ backgroundColor: '#ea433515', color: '#ea4335' }}>
                      <i className="fas fa-upload"></i>
                    </div>
                    <span>Upload Document</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        );

      case 'profile':
        return (
          <div className="dashboard-content">
            <div className="content-header">
              <h2>My Profile</h2>
              <button className="btn-primary">
                <i className="fas fa-edit"></i>
                Edit Profile
              </button>
            </div>
            <div className="profile-container">
              <div className="profile-header">
                <div className="profile-avatar-large">
                  <i className="fas fa-user"></i>
                </div>
                <div className="profile-info">
                  <h3>John Doe</h3>
                  <p>Senior Developer</p>
                  <span className="badge">IT Department</span>
                </div>
              </div>
              
              <div className="profile-sections">
                <div className="profile-section">
                  <h4>Personal Information</h4>
                  <div className="info-grid">
                    <div className="info-item">
                      <label>Full Name</label>
                      <p>John Doe</p>
                    </div>
                    <div className="info-item">
                      <label>Email</label>
                      <p>john.doe@company.com</p>
                    </div>
                    <div className="info-item">
                      <label>Phone</label>
                      <p>+1 234 567 8900</p>
                    </div>
                    <div className="info-item">
                      <label>Date of Birth</label>
                      <p>January 15, 1990</p>
                    </div>
                    <div className="info-item">
                      <label>Gender</label>
                      <p>Male</p>
                    </div>
                    <div className="info-item">
                      <label>Address</label>
                      <p>123 Main Street, City, Country</p>
                    </div>
                  </div>
                </div>
                
                <div className="profile-section">
                  <h4>Employment Information</h4>
                  <div className="info-grid">
                    <div className="info-item">
                      <label>Employee ID</label>
                      <p>EMP001</p>
                    </div>
                    <div className="info-item">
                      <label>Department</label>
                      <p>IT Department</p>
                    </div>
                    <div className="info-item">
                      <label>Position</label>
                      <p>Senior Developer</p>
                    </div>
                    <div className="info-item">
                      <label>Join Date</label>
                      <p>January 15, 2023</p>
                    </div>
                    <div className="info-item">
                      <label>Employment Type</label>
                      <p>Full-time</p>
                    </div>
                    <div className="info-item">
                      <label>Work Location</label>
                      <p>Head Office</p>
                    </div>
                  </div>
                </div>
                
                <div className="profile-section">
                  <h4>Emergency Contact</h4>
                  <div className="info-grid">
                    <div className="info-item">
                      <label>Contact Name</label>
                      <p>Jane Doe</p>
                    </div>
                    <div className="info-item">
                      <label>Relationship</label>
                      <p>Spouse</p>
                    </div>
                    <div className="info-item">
                      <label>Phone</label>
                      <p>+1 234 567 8901</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        );

      case 'attendance':
        return (
          <div className="dashboard-content">
            <div className="content-header">
              <h2>My Attendance</h2>
              <div className="filter-actions">
                <select 
                  className="filter-select-modern"
                  value={attendanceData.selectedMonth}
                  onChange={handleMonthChange}
                >
                  <option value="2024-01">January 2024</option>
                  <option value="2023-12">December 2023</option>
                  <option value="2023-11">November 2023</option>
                  <option value="2023-10">October 2023</option>
                </select>
              </div>
            </div>

            {isInitialLoading ? (
              <div className="loading-state">
                <i className="fas fa-spinner fa-spin"></i>
                <p>Loading attendance data...</p>
              </div>
            ) : (
              <>
                {/* Attendance Overview Cards */}
                <div className="attendance-overview-modern">
                  <div className="att-card-modern gradient-green">
                    <div className="att-icon-modern">
                      <i className="fas fa-check-circle"></i>
                    </div>
                    <div className="att-content-modern">
                      <h3>Present Days</h3>
                      <div className="att-value-modern">{attendanceData.summary?.presentDays || 18}</div>
                      <div className="att-trend-modern">
                        <span className="att-label-modern">Total working days: 22</span>
                      </div>
                    </div>
                  </div>

                  <div className="att-card-modern gradient-red">
                    <div className="att-icon-modern">
                      <i className="fas fa-times-circle"></i>
                    </div>
                    <div className="att-content-modern">
                      <h3>Absent Days</h3>
                      <div className="att-value-modern">{attendanceData.summary?.absentDays || 2}</div>
                      <div className="att-trend-modern">
                        <span className="att-label-modern">Including leaves: 1</span>
                      </div>
                    </div>
                  </div>

                  <div className="att-card-modern gradient-orange">
                    <div className="att-icon-modern">
                      <i className="fas fa-clock"></i>
                    </div>
                    <div className="att-content-modern">
                      <h3>Late Arrivals</h3>
                      <div className="att-value-modern">{attendanceData.summary?.lateArrivals || 1}</div>
                      <div className="att-trend-modern">
                        <span className="att-label-modern">After 9:15 AM</span>
                      </div>
                    </div>
                  </div>

                  <div className="att-card-modern gradient-blue">
                    <div className="att-icon-modern">
                      <i className="fas fa-hourglass-half"></i>
                    </div>
                    <div className="att-content-modern">
                      <h3>Total Hours</h3>
                      <div className="att-value-modern">{attendanceData.summary?.totalHours || 144}h</div>
                      <div className="att-trend-modern">
                        <span className="att-label-modern">Avg: 8h per day</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Attendance Charts */}
                <div className="attendance-charts-section">
                  <div className="chart-card-modern">
                    <div className="chart-header-modern">
                      <h3>Attendance Pattern</h3>
                      <div className="chart-legend-modern">
                        <span className="legend-item"><span className="legend-color" style={{background: '#34a853'}}></span> Present</span>
                        <span className="legend-item"><span className="legend-color" style={{background: '#ea4335'}}></span> Absent</span>
                        <span className="legend-item"><span className="legend-color" style={{background: '#fbbc04'}}></span> Late</span>
                      </div>
                    </div>
                    <div className="chart-container-modern">
                      <ResponsiveContainer width="100%" height={300}>
                        <BarChart data={[
                          { date: 'Jan 18', present: 1, absent: 0, late: 0 },
                          { date: 'Jan 19', present: 0, absent: 0, late: 1 },
                          { date: 'Jan 20', present: 0, absent: 1, late: 0 },
                          { date: 'Jan 21', present: 1, absent: 0, late: 0 },
                          { date: 'Jan 22', present: 1, absent: 0, late: 0 },
                          { date: 'Jan 23', present: 1, absent: 0, late: 0 },
                          { date: 'Jan 24', present: 1, absent: 0, late: 0 },
                          { date: 'Jan 25', present: 0, absent: 1, late: 0 },
                          { date: 'Jan 26', present: 1, absent: 0, late: 0 },
                          { date: 'Jan 29', present: 1, absent: 0, late: 0 },
                          { date: 'Jan 30', present: 1, absent: 0, late: 0 },
                          { date: 'Jan 31', present: 1, absent: 0, late: 0 }
                        ]}>
                          <CartesianGrid strokeDasharray="3 3" stroke="#e0e0e0" />
                          <XAxis dataKey="date" stroke="#666" />
                          <YAxis stroke="#666" />
                          <Tooltip 
                            contentStyle={{ 
                              backgroundColor: '#fff', 
                              border: '1px solid #ddd',
                              borderRadius: '8px',
                              boxShadow: '0 2px 8px rgba(0,0,0,0.1)'
                            }}
                          />
                          <Legend />
                          <Bar dataKey="present" fill="#34a853" name="Present" radius={[4, 4, 0, 0]} />
                          <Bar dataKey="absent" fill="#ea4335" name="Absent" radius={[4, 4, 0, 0]} />
                          <Bar dataKey="late" fill="#fbbc04" name="Late" radius={[4, 4, 0, 0]} />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  </div>

                  <div className="chart-card-modern">
                    <div className="chart-header-modern">
                      <h3>Weekly Hours Summary</h3>
                    </div>
                    <div className="chart-container-modern">
                      <ResponsiveContainer width="100%" height={300}>
                        <AreaChart data={[
                          { week: 'Week 1', hours: 44 },
                          { week: 'Week 2', hours: 42 },
                          { week: 'Week 3', hours: 38 },
                          { week: 'Week 4', hours: 44 }
                        ]}>
                          <CartesianGrid strokeDasharray="3 3" stroke="#e0e0e0" />
                          <XAxis dataKey="week" stroke="#666" />
                          <YAxis stroke="#666" />
                          <Tooltip 
                            contentStyle={{ 
                              backgroundColor: '#fff', 
                              border: '1px solid #ddd',
                              borderRadius: '8px',
                              boxShadow: '0 2px 8px rgba(0,0,0,0.1)'
                            }}
                          />
                          <Area 
                            type="monotone" 
                            dataKey="hours" 
                            stroke="#667eea" 
                            fill="url(#colorHours)" 
                            strokeWidth={2}
                          />
                          <defs>
                            <linearGradient id="colorHours" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="5%" stopColor="#667eea" stopOpacity={0.8}/>
                              <stop offset="95%" stopColor="#667eea" stopOpacity={0}/>
                            </linearGradient>
                          </defs>
                        </AreaChart>
                      </ResponsiveContainer>
                    </div>
                  </div>
                </div>

                {/* Attendance Records Table */}
                <div className="attendance-records-section">
                  <h3>Attendance Records</h3>
                  <div className="data-table-modern">
                    <table>
                      <thead>
                        <tr>
                          <th>Date</th>
                          <th>Check In</th>
                          <th>Check Out</th>
                          <th>Work Hours</th>
                          <th>Break Time</th>
                          <th>Status</th>
                          <th>Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {attendanceData.records.length > 0 ? (
                          attendanceData.records.map((record, index) => (
                            <tr key={index}>
                              <td>
                                <div className="date-display-modern">
                                  <span className="date-modern">{new Date(record.date).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}</span>
                                  <span className="day-modern">{new Date(record.date).toLocaleDateString('en-US', { weekday: 'long' })}</span>
                                </div>
                              </td>
                              <td>
                                <div className="time-display-modern">
                                  <i className="fas fa-sign-in-alt"></i>
                                  {record.checkIn ? new Date(record.checkIn).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }) : '--'}
                                </div>
                              </td>
                              <td>
                                <div className="time-display-modern">
                                  <i className="fas fa-sign-out-alt"></i>
                                  {record.checkOut ? new Date(record.checkOut).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }) : '--'}
                                </div>
                              </td>
                              <td>
                                <div className="hours-display-modern">
                                  <span className="hours-modern">{record.workHours || '--'}</span>
                                </div>
                              </td>
                              <td>
                                <div className="break-display-modern">
                                  <span className="break-modern">{record.breakTime || '0m'}</span>
                                </div>
                              </td>
                              <td>
                                <span className={`status-badge-modern ${record.status?.toLowerCase()}`}>
                                  {record.status || 'Unknown'}
                                </span>
                              </td>
                              <td>
                                <div className="table-actions-modern">
                                  <button className="btn-action-modern view" title="View Details">
                                    <i className="fas fa-eye"></i>
                                  </button>
                                  {(record.status === 'Late' || record.status === 'Absent') && (
                                    <button className="btn-action-modern request" title="Request Correction">
                                      <i className="fas fa-edit"></i>
                                    </button>
                                  )}
                                </div>
                              </td>
                            </tr>
                          ))
                        ) : (
                          <tr>
                            <td colSpan="7" style={{ textAlign: 'center', padding: '40px' }}>
                              <div className="no-data-modern">
                                <i className="fas fa-calendar-times"></i>
                                <p>No attendance records found for this month</p>
                              </div>
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Quick Actions */}
                <div className="attendance-quick-actions">
                  <button className="quick-action-btn-modern check-in">
                    <i className="fas fa-sign-in-alt"></i>
                    <span>Check In</span>
                  </button>
                  <button className="quick-action-btn-modern check-out">
                    <i className="fas fa-sign-out-alt"></i>
                    <span>Check Out</span>
                  </button>
                  <button className="quick-action-btn-modern break">
                    <i className="fas fa-coffee"></i>
                    <span>Start Break</span>
                  </button>
                  <button className="quick-action-btn-modern report">
                    <i className="fas fa-file-alt"></i>
                    <span>Download Report</span>
                  </button>
                </div>
              </>
            )}
          </div>
        );

      case 'leave':
        return (
          <div className="dashboard-content">
            <div className="content-header">
              <h2>Leave Requests</h2>
              <button className="btn-primary" onClick={handleLeaveModalOpen}>
                <i className="fas fa-plus"></i>
                Apply Leave
              </button>
            </div>
            <div className="leave-balance">
              <h3>Leave Balance</h3>
              <div className="balance-cards">
                <div className="balance-card">
                  <h4>Annual Leave</h4>
                  <p>15 / 20 days</p>
                  <div className="progress-bar">
                    <div className="progress" style={{ width: '75%' }}></div>
                  </div>
                </div>
                <div className="balance-card">
                  <h4>Sick Leave</h4>
                  <p>8 / 10 days</p>
                  <div className="progress-bar">
                    <div className="progress" style={{ width: '80%' }}></div>
                  </div>
                </div>
                <div className="balance-card">
                  <h4>Personal Leave</h4>
                  <p>5 / 5 days</p>
                  <div className="progress-bar">
                    <div className="progress" style={{ width: '100%' }}></div>
                  </div>
                </div>
              </div>
            </div>
            <div className="data-table">
              <table>
                <thead>
                  <tr>
                    <th>Leave Type</th>
                    <th>From</th>
                    <th>To</th>
                    <th>Days</th>
                    <th>Reason</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td>Annual Leave</td>
                    <td>2024-02-15</td>
                    <td>2024-02-20</td>
                    <td>5</td>
                    <td>Family vacation</td>
                    <td><span className="status success">Approved</span></td>
                    <td>
                      <button className="btn-action"><i className="fas fa-eye"></i></button>
                    </td>
                  </tr>
                  <tr>
                    <td>Sick Leave</td>
                    <td>2024-01-20</td>
                    <td>2024-01-20</td>
                    <td>1</td>
                    <td>Medical emergency</td>
                    <td><span className="status success">Approved</span></td>
                    <td>
                      <button className="btn-action"><i className="fas fa-eye"></i></button>
                    </td>
                  </tr>
                  <tr>
                    <td>Personal Leave</td>
                    <td>2024-03-01</td>
                    <td>2024-03-01</td>
                    <td>1</td>
                    <td>Personal work</td>
                    <td><span className="status pending">Pending</span></td>
                    <td>
                      <button className="btn-action"><i className="fas fa-eye"></i></button>
                      <button className="btn-action delete"><i className="fas fa-times"></i></button>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        );

      case 'payslips':
        return (
          <div className="dashboard-content">
            <div className="modern-dashboard">
              <div className="page-header-modern">
                <div>
                  <h1>My Payslips</h1>
                  <p>View and download your salary statements</p>
                </div>
                <div className="filter-actions-modern">
                  <select className="filter-select-modern">
                    <option>2024</option>
                    <option>2023</option>
                    <option>2022</option>
                  </select>
                </div>
              </div>

              <div className="payslips-grid-modern">
                <div className="payslip-card-modern latest">
                  <div className="payslip-header-modern">
                    <div className="payslip-icon-modern">
                      <i className="fas fa-file-invoice-dollar"></i>
                    </div>
                    <div className="payslip-title-modern">
                      <h3>January 2024</h3>
                      <span className="payslip-badge-modern latest">Latest</span>
                    </div>
                  </div>
                  <div className="payslip-details-modern">
                    <div className="payslip-row-modern earnings">
                      <span className="payslip-label">Base Salary</span>
                      <span className="payslip-value earnings">$5,000.00</span>
                    </div>
                    <div className="payslip-row-modern earnings">
                      <span className="payslip-label">Overtime</span>
                      <span className="payslip-value earnings">+$375.00</span>
                    </div>
                    <div className="payslip-row-modern earnings">
                      <span className="payslip-label">Bonus</span>
                      <span className="payslip-value earnings">+$500.00</span>
                    </div>
                    <div className="payslip-divider"></div>
                    <div className="payslip-row-modern deduction">
                      <span className="payslip-label">Deductions</span>
                      <span className="payslip-value deduction">-$350.00</span>
                    </div>
                    <div className="payslip-row-modern deduction">
                      <span className="payslip-label">Taxes</span>
                      <span className="payslip-value deduction">-$1,100.00</span>
                    </div>
                    <div className="payslip-divider"></div>
                    <div className="payslip-row-modern total">
                      <span className="payslip-label total">Net Pay</span>
                      <span className="payslip-value total">$4,425.00</span>
                    </div>
                  </div>
                  <div className="payslip-actions-modern">
                    <button 
                      className="btn-action-modern primary"
                      onClick={() => handleViewPayslip({
                        period: 'January 2024',
                        payDate: '2024-01-31',
                        currency: '$',
                        earnings: [
                          { description: 'Base Salary', type: 'Monthly', amount: 5000 },
                          { description: 'Overtime', type: 'Extra', amount: 375 },
                          { description: 'Bonus', type: 'Performance', amount: 500 }
                        ],
                        deductions: [
                          { description: 'Insurance', type: 'Benefits', amount: 350 },
                          { description: 'Income Tax', type: 'Tax', amount: 1100 }
                        ],
                        totalEarnings: 5875,
                        totalDeductions: 1450,
                        netPay: 4425
                      })}
                    >
                      <i className="fas fa-eye"></i> View
                    </button>
                    <button 
                      className="btn-action-modern secondary"
                      onClick={() => handleDownloadPayslip({
                        period: 'January 2024',
                        payDate: '2024-01-31',
                        currency: '$',
                        earnings: [
                          { description: 'Base Salary', type: 'Monthly', amount: 5000 },
                          { description: 'Overtime', type: 'Extra', amount: 375 },
                          { description: 'Bonus', type: 'Performance', amount: 500 }
                        ],
                        deductions: [
                          { description: 'Insurance', type: 'Benefits', amount: 350 },
                          { description: 'Income Tax', type: 'Tax', amount: 1100 }
                        ],
                        totalEarnings: 5875,
                        totalDeductions: 1450,
                        netPay: 4425
                      })}
                    >
                      <i className="fas fa-download"></i> Download PDF
                    </button>
                  </div>
                </div>

                <div className="payslip-card-modern">
                  <div className="payslip-header-modern">
                    <div className="payslip-icon-modern">
                      <i className="fas fa-file-invoice-dollar"></i>
                    </div>
                    <div className="payslip-title-modern">
                      <h3>December 2023</h3>
                      <span className="payslip-badge-modern previous">Previous</span>
                    </div>
                  </div>
                  <div className="payslip-details-modern">
                    <div className="payslip-row-modern earnings">
                      <span className="payslip-label">Base Salary</span>
                      <span className="payslip-value earnings">$5,000.00</span>
                    </div>
                    <div className="payslip-row-modern earnings">
                      <span className="payslip-label">Overtime</span>
                      <span className="payslip-value earnings">+$0.00</span>
                    </div>
                    <div className="payslip-row-modern earnings">
                      <span className="payslip-label">Bonus</span>
                      <span className="payslip-value earnings">+$840.00</span>
                    </div>
                    <div className="payslip-divider"></div>
                    <div className="payslip-row-modern deduction">
                      <span className="payslip-label">Deductions</span>
                      <span className="payslip-value deduction">-$350.00</span>
                    </div>
                    <div className="payslip-row-modern deduction">
                      <span className="payslip-label">Taxes</span>
                      <span className="payslip-value deduction">-$1,100.00</span>
                    </div>
                    <div className="payslip-divider"></div>
                    <div className="payslip-row-modern total">
                      <span className="payslip-label total">Net Pay</span>
                      <span className="payslip-value total">$4,390.00</span>
                    </div>
                  </div>
                  <div className="payslip-actions-modern">
                    <button 
                      className="btn-action-modern primary"
                      onClick={() => handleViewPayslip({
                        period: 'December 2023',
                        payDate: '2023-12-31',
                        currency: '$',
                        earnings: [
                          { description: 'Base Salary', type: 'Monthly', amount: 5000 },
                          { description: 'Overtime', type: 'Extra', amount: 0 },
                          { description: 'Bonus', type: 'Performance', amount: 840 }
                        ],
                        deductions: [
                          { description: 'Insurance', type: 'Benefits', amount: 350 },
                          { description: 'Income Tax', type: 'Tax', amount: 1100 }
                        ],
                        totalEarnings: 5840,
                        totalDeductions: 1450,
                        netPay: 4390
                      })}
                    >
                      <i className="fas fa-eye"></i> View
                    </button>
                    <button 
                      className="btn-action-modern secondary"
                      onClick={() => handleDownloadPayslip({
                        period: 'December 2023',
                        payDate: '2023-12-31',
                        currency: '$',
                        earnings: [
                          { description: 'Base Salary', type: 'Monthly', amount: 5000 },
                          { description: 'Overtime', type: 'Extra', amount: 0 },
                          { description: 'Bonus', type: 'Performance', amount: 840 }
                        ],
                        deductions: [
                          { description: 'Insurance', type: 'Benefits', amount: 350 },
                          { description: 'Income Tax', type: 'Tax', amount: 1100 }
                        ],
                        totalEarnings: 5840,
                        totalDeductions: 1450,
                        netPay: 4390
                      })}
                    >
                      <i className="fas fa-download"></i> Download PDF
                    </button>
                  </div>
                </div>

                <div className="payslip-card-modern">
                  <div className="payslip-header-modern">
                    <div className="payslip-icon-modern">
                      <i className="fas fa-file-invoice-dollar"></i>
                    </div>
                    <div className="payslip-title-modern">
                      <h3>November 2023</h3>
                      <span className="payslip-badge-modern previous">Previous</span>
                    </div>
                  </div>
                  <div className="payslip-details-modern">
                    <div className="payslip-row-modern earnings">
                      <span className="payslip-label">Base Salary</span>
                      <span className="payslip-value earnings">$5,000.00</span>
                    </div>
                    <div className="payslip-row-modern earnings">
                      <span className="payslip-label">Overtime</span>
                      <span className="payslip-value earnings">+$280.00</span>
                    </div>
                    <div className="payslip-row-modern earnings">
                      <span className="payslip-label">Bonus</span>
                      <span className="payslip-value earnings">+$0.00</span>
                    </div>
                    <div className="payslip-divider"></div>
                    <div className="payslip-row-modern deduction">
                      <span className="payslip-label">Deductions</span>
                      <span className="payslip-value deduction">-$350.00</span>
                    </div>
                    <div className="payslip-row-modern deduction">
                      <span className="payslip-label">Taxes</span>
                      <span className="payslip-value deduction">-$1,100.00</span>
                    </div>
                    <div className="payslip-divider"></div>
                    <div className="payslip-row-modern total">
                      <span className="payslip-label total">Net Pay</span>
                      <span className="payslip-value total">$3,830.00</span>
                    </div>
                  </div>
                  <div className="payslip-actions-modern">
                    <button 
                      className="btn-action-modern primary"
                      onClick={() => handleViewPayslip({
                        period: 'November 2023',
                        payDate: '2023-11-30',
                        currency: '$',
                        earnings: [
                          { description: 'Base Salary', type: 'Monthly', amount: 5000 },
                          { description: 'Overtime', type: 'Extra', amount: 280 },
                          { description: 'Bonus', type: 'Performance', amount: 0 }
                        ],
                        deductions: [
                          { description: 'Insurance', type: 'Benefits', amount: 350 },
                          { description: 'Income Tax', type: 'Tax', amount: 1100 }
                        ],
                        totalEarnings: 5280,
                        totalDeductions: 1450,
                        netPay: 3830
                      })}
                    >
                      <i className="fas fa-eye"></i> View
                    </button>
                    <button 
                      className="btn-action-modern secondary"
                      onClick={() => handleDownloadPayslip({
                        period: 'November 2023',
                        payDate: '2023-11-30',
                        currency: '$',
                        earnings: [
                          { description: 'Base Salary', type: 'Monthly', amount: 5000 },
                          { description: 'Overtime', type: 'Extra', amount: 280 },
                          { description: 'Bonus', type: 'Performance', amount: 0 }
                        ],
                        deductions: [
                          { description: 'Insurance', type: 'Benefits', amount: 350 },
                          { description: 'Income Tax', type: 'Tax', amount: 1100 }
                        ],
                        totalEarnings: 5280,
                        totalDeductions: 1450,
                        netPay: 3830
                      })}
                    >
                      <i className="fas fa-download"></i> Download PDF
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        );

      case 'performance':
        return (
          <div className="dashboard-content">
            <div className="content-header">
              <h2>My Performance</h2>
              <button className="btn-primary">
                <i className="fas fa-plus"></i> Set Goals
              </button>
            </div>

            {isInitialLoading ? (
              <div className="loading-state">
                <i className="fas fa-spinner fa-spin"></i>
                <p>Loading performance data...</p>
              </div>
            ) : (
              <>
                {/* Performance Overview Cards */}
                <div className="performance-overview-modern">
                  <div className="perf-card-modern gradient-purple">
                    <div className="perf-icon-modern">
                      <i className="fas fa-star"></i>
                    </div>
                    <div className="perf-content-modern">
                      <h3>Overall Rating</h3>
                      <div className="perf-value-modern">4.8<span className="perf-suffix">/5</span></div>
                      <div className="perf-trend-modern positive">
                        <i className="fas fa-arrow-up"></i> +0.3 from last quarter
                      </div>
                    </div>
                  </div>

                  <div className="perf-card-modern gradient-green">
                    <div className="perf-icon-modern">
                      <i className="fas fa-bullseye"></i>
                    </div>
                    <div className="perf-content-modern">
                      <h3>Goals Achieved</h3>
                      <div className="perf-value-modern">85<span className="perf-suffix">%</span></div>
                      <div className="perf-trend-modern positive">
                        <i className="fas fa-arrow-up"></i> +12% from last quarter
                      </div>
                    </div>
                  </div>

                  <div className="perf-card-modern gradient-blue">
                    <div className="perf-icon-modern">
                      <i className="fas fa-trophy"></i>
                    </div>
                    <div className="perf-content-modern">
                      <h3>Skills Score</h3>
                      <div className="perf-value-modern">92<span className="perf-suffix">%</span></div>
                      <div className="perf-trend-modern positive">
                        <i className="fas fa-arrow-up"></i> +5% from last quarter
                      </div>
                    </div>
                  </div>

                  <div className="perf-card-modern gradient-orange">
                    <div className="perf-icon-modern">
                      <i className="fas fa-chart-line"></i>
                    </div>
                    <div className="perf-content-modern">
                      <h3>Performance Trend</h3>
                      <div className="perf-value-modern">A<span className="perf-suffix">+</span></div>
                      <div className="perf-trend-modern positive">
                        <i className="fas fa-arrow-up"></i> Consistent improvement
                      </div>
                    </div>
                  </div>
                </div>

                {/* Performance Charts */}
                <div className="performance-charts-section">
                  <div className="chart-card-modern">
                    <div className="chart-header-modern">
                      <h3>Performance Trend Over Time</h3>
                      <div className="chart-legend-modern">
                        <span className="legend-item"><span className="legend-color" style={{background: '#667eea'}}></span> Rating</span>
                        <span className="legend-item"><span className="legend-color" style={{background: '#764ba2'}}></span> Goals</span>
                      </div>
                    </div>
                    <div className="chart-container-modern">
                      <ResponsiveContainer width="100%" height={300}>
                        <LineChart data={[
                          { quarter: 'Q1 2023', rating: 4.2, goals: 70 },
                          { quarter: 'Q2 2023', rating: 4.4, goals: 72 },
                          { quarter: 'Q3 2023', rating: 4.5, goals: 78 },
                          { quarter: 'Q4 2023', rating: 4.8, goals: 85 }
                        ]}>
                          <CartesianGrid strokeDasharray="3 3" stroke="#e0e0e0" />
                          <XAxis dataKey="quarter" stroke="#666" />
                          <YAxis stroke="#666" domain={[0, 5]} />
                          <Tooltip 
                            contentStyle={{ 
                              backgroundColor: '#fff', 
                              border: '1px solid #ddd',
                              borderRadius: '8px',
                              boxShadow: '0 2px 8px rgba(0,0,0,0.1)'
                            }}
                          />
                          <Legend />
                          <Line 
                            type="monotone" 
                            dataKey="rating" 
                            stroke="#667eea" 
                            strokeWidth={3}
                            dot={{ fill: '#667eea', strokeWidth: 2, r: 5 }}
                            activeDot={{ r: 7 }}
                            name="Rating"
                          />
                          <Line 
                            type="monotone" 
                            dataKey="goals" 
                            stroke="#764ba2" 
                            strokeWidth={3}
                            dot={{ fill: '#764ba2', strokeWidth: 2, r: 5 }}
                            activeDot={{ r: 7 }}
                            name="Goals %"
                          />
                        </LineChart>
                      </ResponsiveContainer>
                    </div>
                  </div>

                  <div className="chart-card-modern">
                    <div className="chart-header-modern">
                      <h3>Skills Assessment</h3>
                    </div>
                    <div className="skills-grid-modern">
                      <div className="skill-item-modern">
                        <div className="skill-info-modern">
                          <span className="skill-name-modern">JavaScript</span>
                          <span className="skill-percent-modern">95%</span>
                        </div>
                        <div className="skill-bar-modern">
                          <div className="skill-progress-modern" style={{width: '95%', background: 'linear-gradient(90deg, #667eea, #764ba2)'}}></div>
                        </div>
                      </div>
                      <div className="skill-item-modern">
                        <div className="skill-info-modern">
                          <span className="skill-name-modern">React</span>
                          <span className="skill-percent-modern">92%</span>
                        </div>
                        <div className="skill-bar-modern">
                          <div className="skill-progress-modern" style={{width: '92%', background: 'linear-gradient(90deg, #667eea, #764ba2)'}}></div>
                        </div>
                      </div>
                      <div className="skill-item-modern">
                        <div className="skill-info-modern">
                          <span className="skill-name-modern">Node.js</span>
                          <span className="skill-percent-modern">88%</span>
                        </div>
                        <div className="skill-bar-modern">
                          <div className="skill-progress-modern" style={{width: '88%', background: 'linear-gradient(90deg, #667eea, #764ba2)'}}></div>
                        </div>
                      </div>
                      <div className="skill-item-modern">
                        <div className="skill-info-modern">
                          <span className="skill-name-modern">SQL</span>
                          <span className="skill-percent-modern">85%</span>
                        </div>
                        <div className="skill-bar-modern">
                          <div className="skill-progress-modern" style={{width: '85%', background: 'linear-gradient(90deg, #667eea, #764ba2)'}}></div>
                        </div>
                      </div>
                      <div className="skill-item-modern">
                        <div className="skill-info-modern">
                          <span className="skill-name-modern">Python</span>
                          <span className="skill-percent-modern">78%</span>
                        </div>
                        <div className="skill-bar-modern">
                          <div className="skill-progress-modern" style={{width: '78%', background: 'linear-gradient(90deg, #667eea, #764ba2)'}}></div>
                        </div>
                      </div>
                      <div className="skill-item-modern">
                        <div className="skill-info-modern">
                          <span className="skill-name-modern">Communication</span>
                          <span className="skill-percent-modern">90%</span>
                        </div>
                        <div className="skill-bar-modern">
                          <div className="skill-progress-modern" style={{width: '90%', background: 'linear-gradient(90deg, #667eea, #764ba2)'}}></div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Goals Progress */}
                <div className="goals-section-modern">
                  <h3>Current Goals Progress</h3>
                  <div className="goals-grid-modern">
                    <div className="goal-card-modern">
                      <div className="goal-header-modern">
                        <span className="goal-title-modern">Complete React Certification</span>
                        <span className="goal-status-modern active">In Progress</span>
                      </div>
                      <div className="goal-progress-modern">
                        <div className="progress-bar-modern">
                          <div className="progress-fill-modern" style={{width: '75%'}}></div>
                        </div>
                        <span className="progress-text-modern">75%</span>
                      </div>
                      <div className="goal-meta-modern">
                        <span><i className="fas fa-calendar"></i> Due: Dec 31, 2024</span>
                        <span><i className="fas fa-flag"></i> Priority: High</span>
                      </div>
                    </div>

                    <div className="goal-card-modern">
                      <div className="goal-header-modern">
                        <span className="goal-title-modern">Lead Team Project</span>
                        <span className="goal-status-modern active">In Progress</span>
                      </div>
                      <div className="goal-progress-modern">
                        <div className="progress-bar-modern">
                          <div className="progress-fill-modern" style={{width: '60%'}}></div>
                        </div>
                        <span className="progress-text-modern">60%</span>
                      </div>
                      <div className="goal-meta-modern">
                        <span><i className="fas fa-calendar"></i> Due: Nov 30, 2024</span>
                        <span><i className="fas fa-flag"></i> Priority: Medium</span>
                      </div>
                    </div>

                    <div className="goal-card-modern">
                      <div className="goal-header-modern">
                        <span className="goal-title-modern">Improve SQL Skills</span>
                        <span className="goal-status-modern completed">Completed</span>
                      </div>
                      <div className="goal-progress-modern">
                        <div className="progress-bar-modern">
                          <div className="progress-fill-modern completed" style={{width: '100%'}}></div>
                        </div>
                        <span className="progress-text-modern">100%</span>
                      </div>
                      <div className="goal-meta-modern">
                        <span><i className="fas fa-calendar"></i> Completed: Oct 15, 2024</span>
                        <span><i className="fas fa-flag"></i> Priority: Low</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Performance Reviews Table */}
                <div className="performance-reviews-section">
                  <h3>Performance Reviews History</h3>
                  <div className="data-table-modern">
                    <table>
                      <thead>
                        <tr>
                          <th>Review Period</th>
                          <th>Rating</th>
                          <th>Goals Achieved</th>
                          <th>Key Skills</th>
                          <th>Feedback Summary</th>
                          <th>Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr>
                          <td>
                            <div className="review-period-modern">
                              <span className="period-modern">Q4 2023</span>
                              <span className="reviewer-modern">Reviewed by: Sarah Johnson</span>
                            </div>
                          </td>
                          <td>
                            <div className="rating-display-modern">
                              <div className="stars-modern">★★★★★</div>
                              <span className="rating-number-modern">5.0</span>
                            </div>
                          </td>
                          <td>
                            <div className="goals-achieved-modern">
                              <span className="goals-percent-modern">85%</span>
                              <span className="goals-label-modern">8/10 goals</span>
                            </div>
                          </td>
                          <td>
                            <div className="skills-tags-modern">
                              <span className="skill-tag-modern">JavaScript</span>
                              <span className="skill-tag-modern">React</span>
                              <span className="skill-tag-modern">SQL</span>
                            </div>
                          </td>
                          <td>
                            <div className="feedback-summary-modern">
                              Excellent performance, met all targets. Strong technical skills and good team collaboration.
                            </div>
                          </td>
                          <td>
                            <div className="table-actions-modern">
                              <button className="btn-action-modern view" title="View Details">
                                <i className="fas fa-eye"></i>
                              </button>
                              <button className="btn-action-modern download" title="Download Report">
                                <i className="fas fa-download"></i>
                              </button>
                            </div>
                          </td>
                        </tr>
                        <tr>
                          <td>
                            <div className="review-period-modern">
                              <span className="period-modern">Q3 2023</span>
                              <span className="reviewer-modern">Reviewed by: Michael Chen</span>
                            </div>
                          </td>
                          <td>
                            <div className="rating-display-modern">
                              <div className="stars-modern">★★★★☆</div>
                              <span className="rating-number-modern">4.0</span>
                            </div>
                          </td>
                          <td>
                            <div className="goals-achieved-modern">
                              <span className="goals-percent-modern">78%</span>
                              <span className="goals-label-modern">7/9 goals</span>
                            </div>
                          </td>
                          <td>
                            <div className="skills-tags-modern">
                              <span className="skill-tag-modern">JavaScript</span>
                              <span className="skill-tag-modern">React</span>
                            </div>
                          </td>
                          <td>
                            <div className="feedback-summary-modern">
                              Good performance overall. Some room for improvement in project management.
                            </div>
                          </td>
                          <td>
                            <div className="table-actions-modern">
                              <button className="btn-action-modern view" title="View Details">
                                <i className="fas fa-eye"></i>
                              </button>
                              <button className="btn-action-modern download" title="Download Report">
                                <i className="fas fa-download"></i>
                              </button>
                            </div>
                          </td>
                        </tr>
                        <tr>
                          <td>
                            <div className="review-period-modern">
                              <span className="period-modern">Q2 2023</span>
                              <span className="reviewer-modern">Reviewed by: Emily Davis</span>
                            </div>
                          </td>
                          <td>
                            <div className="rating-display-modern">
                              <div className="stars-modern">★★★★☆</div>
                              <span className="rating-number-modern">4.0</span>
                            </div>
                          </td>
                          <td>
                            <div className="goals-achieved-modern">
                              <span className="goals-percent-modern">72%</span>
                              <span className="goals-label-modern">6/8 goals</span>
                            </div>
                          </td>
                          <td>
                            <div className="skills-tags-modern">
                              <span className="skill-tag-modern">JavaScript</span>
                              <span className="skill-tag-modern">SQL</span>
                            </div>
                          </td>
                          <td>
                            <div className="feedback-summary-modern">
                              Consistent performance. Good technical foundation, need to expand skill set.
                            </div>
                          </td>
                          <td>
                            <div className="table-actions-modern">
                              <button className="btn-action-modern view" title="View Details">
                                <i className="fas fa-eye"></i>
                              </button>
                              <button className="btn-action-modern download" title="Download Report">
                                <i className="fas fa-download"></i>
                              </button>
                            </div>
                          </td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                </div>
              </>
            )}
          </div>
        );

      case 'documents':
        return (
          <div className="dashboard-content">
            <div className="content-header">
              <h2>My Documents</h2>
              <button className="btn-primary">
                <i className="fas fa-upload"></i>
                Upload Document
              </button>
            </div>
            <div className="documents-grid">
              <div className="document-card">
                <div className="document-icon pdf">
                  <i className="fas fa-file-pdf"></i>
                </div>
                <h3>Employment Contract</h3>
                <p>Uploaded: Jan 15, 2023</p>
                <div className="document-actions">
                  <button className="btn-action"><i className="fas fa-eye"></i> View</button>
                  <button className="btn-action"><i className="fas fa-download"></i> Download</button>
                </div>
              </div>
              <div className="document-card">
                <div className="document-icon pdf">
                  <i className="fas fa-file-pdf"></i>
                </div>
                <h3>NDA Agreement</h3>
                <p>Uploaded: Jan 15, 2023</p>
                <div className="document-actions">
                  <button className="btn-action"><i className="fas fa-eye"></i> View</button>
                  <button className="btn-action"><i className="fas fa-download"></i> Download</button>
                </div>
              </div>
              <div className="document-card">
                <div className="document-icon image">
                  <i className="fas fa-file-image"></i>
                </div>
                <h3>ID Card Copy</h3>
                <p>Uploaded: Jan 20, 2023</p>
                <div className="document-actions">
                  <button className="btn-action"><i className="fas fa-eye"></i> View</button>
                  <button className="btn-action"><i className="fas fa-download"></i> Download</button>
                </div>
              </div>
              <div className="document-card">
                <div className="document-icon pdf">
                  <i className="fas fa-file-pdf"></i>
                </div>
                <h3>Certificate - React</h3>
                <p>Uploaded: Jun 10, 2023</p>
                <div className="document-actions">
                  <button className="btn-action"><i className="fas fa-eye"></i> View</button>
                  <button className="btn-action"><i className="fas fa-download"></i> Download</button>
                </div>
              </div>
              <div className="document-card">
                <div className="document-icon pdf">
                  <i className="fas fa-file-pdf"></i>
                </div>
                <h3>Certificate - Java</h3>
                <p>Uploaded: Aug 15, 2023</p>
                <div className="document-actions">
                  <button className="btn-action"><i className="fas fa-eye"></i> View</button>
                  <button className="btn-action"><i className="fas fa-download"></i> Download</button>
                </div>
              </div>
              <div className="document-card upload">
                <div className="document-icon upload">
                  <i className="fas fa-cloud-upload-alt"></i>
                </div>
                <h3>Upload New</h3>
                <p>Click to upload</p>
              </div>
            </div>
          </div>
        );

      case 'notifications':
        return (
          <div className="dashboard-content">
            <div className="content-header">
              <h2>Notifications</h2>
              <button className="btn-primary">
                <i className="fas fa-check-double"></i>
                Mark All Read
              </button>
            </div>
            <div className="notifications-list">
              <div className="notification-item unread">
                <div className="notification-icon success">
                  <i className="fas fa-calendar-check"></i>
                </div>
                <div className="notification-details">
                  <h4>Leave Request Approved</h4>
                  <p>Your leave request for Feb 15-20 has been approved</p>
                  <span>2 hours ago</span>
                </div>
                <button className="btn-close">
                  <i className="fas fa-times"></i>
                </button>
              </div>
              <div className="notification-item unread">
                <div className="notification-icon info">
                  <i className="fas fa-file-invoice-dollar"></i>
                </div>
                <div className="notification-details">
                  <h4>Payslip Generated</h4>
                  <p>Your January 2024 payslip is now available</p>
                  <span>1 day ago</span>
                </div>
                <button className="btn-close">
                  <i className="fas fa-times"></i>
                </button>
              </div>
              <div className="notification-item">
                <div className="notification-icon warning">
                  <i className="fas fa-calendar-alt"></i>
                </div>
                <div className="notification-details">
                  <h4>Performance Review Scheduled</h4>
                  <p>Your Q1 2024 performance review is scheduled for Feb 28</p>
                  <span>3 days ago</span>
                </div>
                <button className="btn-close">
                  <i className="fas fa-times"></i>
                </button>
              </div>
              <div className="notification-item">
                <div className="notification-icon info">
                  <i className="fas fa-graduation-cap"></i>
                </div>
                <div className="notification-details">
                  <h4>Training Available</h4>
                  <p>New training course "Advanced React" is now available</p>
                  <span>5 days ago</span>
                </div>
                <button className="btn-close">
                  <i className="fas fa-times"></i>
                </button>
              </div>
              <div className="notification-item">
                <div className="notification-icon success">
                  <i className="fas fa-clock"></i>
                </div>
                <div className="notification-details">
                  <h4>Attendance Updated</h4>
                  <p>Your attendance for January has been updated</p>
                  <span>1 week ago</span>
                </div>
                <button className="btn-close">
                  <i className="fas fa-times"></i>
                </button>
              </div>
            </div>
          </div>
        );

      case 'settings':
        return (
          <div className="dashboard-content">
            <h2>Settings</h2>
            <div className="settings-grid">
              <div className="setting-card">
                <h3>Account Settings</h3>
                <div className="setting-item">
                  <label>Change Password</label>
                  <button className="btn-action">Change Password</button>
                </div>
                <div className="setting-item">
                  <label>Email Notifications</label>
                  <input type="checkbox" defaultChecked />
                </div>
                <div className="setting-item">
                  <label>SMS Notifications</label>
                  <input type="checkbox" />
                </div>
              </div>
              <div className="setting-card">
                <h3>Privacy Settings</h3>
                <div className="setting-item">
                  <label>Profile Visibility</label>
                  <select>
                    <option>Public</option>
                    <option>Private</option>
                  </select>
                </div>
                <div className="setting-item">
                  <label>Show Contact Info</label>
                  <input type="checkbox" defaultChecked />
                </div>
              </div>
              <div className="setting-card">
                <h3>Preferences</h3>
                <div className="setting-item">
                  <label>Language</label>
                  <select>
                    <option>English</option>
                    <option>Spanish</option>
                    <option>French</option>
                  </select>
                </div>
                <div className="setting-item">
                  <label>Timezone</label>
                  <select>
                    <option>UTC-5 (Eastern)</option>
                    <option>UTC-6 (Central)</option>
                    <option>UTC-8 (Pacific)</option>
                  </select>
                </div>
              </div>
            </div>
          </div>
        );

      default:
        return <div className="dashboard-content">Select a tab</div>;
    }
  };

  return (
    <>
      <ProfessionalLoader loading={isInitialLoading} minDuration={1000} />
      
      <div className="employee-dashboard">
        {/* Sidebar */}
        <div className={`sidebar ${sidebarOpen ? 'open' : 'closed'}`}>
        <div className="sidebar-header">
          <div className="logo">
            <i className="fas fa-users-cog"></i>
            <span>HRMS</span>
          </div>
          <button className="sidebar-toggle" onClick={() => setSidebarOpen(!sidebarOpen)}>
            <i className={`fas ${sidebarOpen ? 'fa-chevron-left' : 'fa-chevron-right'}`}></i>
          </button>
        </div>
        
        <div className="sidebar-menu">
          {menuItems.length > 0 && (
            <>
              <div className="menu-section">
                <h3>My Info</h3>
                {menuItems.filter(item => ['overview', 'profile'].includes(item.id)).map((item) => (
                  item.link ? (
                    <Link
                      key={item.id}
                      to={item.link}
                      className={`menu-item ${activeTab === item.id ? 'active' : ''}`}
                    >
                      <i className={item.icon}></i>
                      <span>{item.label}</span>
                    </Link>
                  ) : (
                    <button
                      key={item.id}
                      className={`menu-item ${activeTab === item.id ? 'active' : ''}`}
                      onClick={() => setActiveTab(item.id)}
                    >
                      <i className={item.icon}></i>
                      <span>{item.label}</span>
                    </button>
                  )
                ))}
              </div>
          
              <div className="menu-section">
                <h3>Work</h3>
                {menuItems.filter(item => ['attendance', 'face-registration', 'leave', 'payslips', 'performance'].includes(item.id)).map((item) => (
                  item.link ? (
                    <Link
                      key={item.id}
                      to={item.link}
                      className={`menu-item ${activeTab === item.id ? 'active' : ''}`}
                    >
                      <i className={item.icon}></i>
                      <span>{item.label}</span>
                    </Link>
                  ) : (
                    <button
                      key={item.id}
                      className={`menu-item ${activeTab === item.id ? 'active' : ''}`}
                      onClick={() => setActiveTab(item.id)}
                    >
                      <i className={item.icon}></i>
                      <span>{item.label}</span>
                    </button>
                  )
                ))}
              </div>
          
              <div className="menu-section">
                <h3>System</h3>
                {menuItems.filter(item => ['documents', 'notifications', 'settings'].includes(item.id)).map((item) => (
                  item.link ? (
                    <Link
                      key={item.id}
                      to={item.link}
                      className={`menu-item ${activeTab === item.id ? 'active' : ''}`}
                    >
                      <i className={item.icon}></i>
                      <span>{item.label}</span>
                    </Link>
                  ) : (
                    <button
                      key={item.id}
                      className={`menu-item ${activeTab === item.id ? 'active' : ''}`}
                      onClick={() => setActiveTab(item.id)}
                    >
                      <i className={item.icon}></i>
                      <span>{item.label}</span>
                    </button>
                  )
                ))}
              </div>
            </>
          )}
        </div>
        
        <div className="sidebar-footer">
          <div className="user-info">
            <div className="user-avatar">
              <i className="fas fa-user"></i>
            </div>
            <div className="user-details">
              <h4>John Doe</h4>
              <p>john.doe@company.com</p>
            </div>
          </div>
          <Link to="/" className="logout-btn">
            <i className="fas fa-sign-out-alt"></i>
            Logout
          </Link>
        </div>
      </div>

      {/* Main Content */}
      <div className="main-content">
        <div className="top-bar">
          <div className="breadcrumbs">
            <Link to="/">Home</Link>
            <span>/</span>
            <span>Employee Dashboard</span>
          </div>
          <div className="top-bar-actions">
            <NotificationBell />
            <button className="action-btn">
              <i className="fas fa-cog"></i>
            </button>
          </div>
        </div>
        
        {renderContent()}
      </div>

      {/* Leave Application Modal */}
      {showLeaveModal && (
        <div className="modal-overlay" onClick={handleLeaveModalClose}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Apply for Leave</h3>
              <button className="modal-close" onClick={handleLeaveModalClose}>
                <i className="fas fa-times"></i>
              </button>
            </div>
            
            {error && <div className="error-message">{error}</div>}
            {success && <div className="success-message">{success}</div>}
            
            <form onSubmit={handleLeaveSubmit} className="leave-form">
              <div className="form-group">
                <label>Leave Type *</label>
                <select
                  name="leaveTypeId"
                  value={leaveFormData.leaveTypeId}
                  onChange={handleLeaveInputChange}
                  required
                >
                  <option value="">Select Leave Type</option>
                  {leaveTypes.map(type => (
                    <option key={type._id} value={type._id}>
                      {type.name} ({type.code})
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Start Date *</label>
                  <input
                    type="text"
                    name="startDate"
                    value={formatDateForDisplay(leaveFormData.startDate)}
                    onChange={handleDateInputChange}
                    required
                    placeholder="mm/dd/yyyy"
                    pattern="(0[1-9]|1[0-2])/(0[1-9]|[12][0-9]|3[01])/\d{4}"
                  />
                </div>
                <div className="form-group">
                  <label>End Date *</label>
                  <input
                    type="text"
                    name="endDate"
                    value={formatDateForDisplay(leaveFormData.endDate)}
                    onChange={handleDateInputChange}
                    required
                    placeholder="mm/dd/yyyy"
                    pattern="(0[1-9]|1[0-2])/(0[1-9]|[12][0-9]|3[01])/\d{4}"
                  />
                </div>
              </div>

              <div className="form-group">
                <label>Reason *</label>
                <textarea
                  name="reason"
                  value={leaveFormData.reason}
                  onChange={handleLeaveInputChange}
                  required
                  rows="3"
                  placeholder="Please provide reason for leave"
                />
              </div>

              <div className="form-group">
                <label>Additional Notes</label>
                <textarea
                  name="notes"
                  value={leaveFormData.notes}
                  onChange={handleLeaveInputChange}
                  rows="2"
                  placeholder="Any additional information"
                />
              </div>

              <div className="form-group">
                <label>Emergency Contact</label>
                <input
                  type="text"
                  name="emergencyContact"
                  value={leaveFormData.emergencyContact}
                  onChange={handleLeaveInputChange}
                  placeholder="Emergency contact number"
                />
              </div>

              <div className="form-group">
                <label>Work Handover</label>
                <textarea
                  name="handover"
                  value={leaveFormData.handover}
                  onChange={handleLeaveInputChange}
                  rows="2"
                  placeholder="Brief handover information"
                />
              </div>

              <div className="modal-actions">
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={handleLeaveModalClose}
                  disabled={loading}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn-primary"
                  disabled={loading}
                >
                  {loading ? 'Submitting...' : 'Submit Application'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Payslip View Modal */}
      {showPayslipModal && selectedPayslip && (
        <div className="modal-overlay" onClick={handlePayslipModalClose}>
          <div className="modal-content payslip-modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Payslip Details - {selectedPayslip.period}</h3>
              <button className="modal-close" onClick={handlePayslipModalClose}>
                <i className="fas fa-times"></i>
              </button>
            </div>
            
            <div className="payslip-modal-body">
              <div className="payslip-modal-header">
                <div className="payslip-modal-info">
                  <p><strong>Pay Date:</strong> {selectedPayslip.payDate}</p>
                  <p><strong>Currency:</strong> {selectedPayslip.currency}</p>
                </div>
                <div className="payslip-modal-total">
                  <p>Net Pay</p>
                  <p className="total-amount">{selectedPayslip.currency}{selectedPayslip.netPay.toLocaleString()}</p>
                </div>
              </div>

              <div className="payslip-modal-section">
                <h4>Earnings</h4>
                <div className="payslip-modal-rows">
                  {selectedPayslip.earnings.map((earning, index) => (
                    <div key={index} className="payslip-modal-row earnings">
                      <span>{earning.description}</span>
                      <span className="payslip-modal-value earnings">
                        {selectedPayslip.currency}{earning.amount.toLocaleString()}
                      </span>
                    </div>
                  ))}
                  <div className="payslip-modal-row total earnings">
                    <span>Total Earnings</span>
                    <span className="payslip-modal-value total earnings">
                      {selectedPayslip.currency}{selectedPayslip.totalEarnings.toLocaleString()}
                    </span>
                  </div>
                </div>
              </div>

              <div className="payslip-modal-section">
                <h4>Deductions</h4>
                <div className="payslip-modal-rows">
                  {selectedPayslip.deductions.map((deduction, index) => (
                    <div key={index} className="payslip-modal-row deduction">
                      <span>{deduction.description}</span>
                      <span className="payslip-modal-value deduction">
                        -{selectedPayslip.currency}{deduction.amount.toLocaleString()}
                      </span>
                    </div>
                  ))}
                  <div className="payslip-modal-row total deduction">
                    <span>Total Deductions</span>
                    <span className="payslip-modal-value total deduction">
                      -{selectedPayslip.currency}{selectedPayslip.totalDeductions.toLocaleString()}
                    </span>
                  </div>
                </div>
              </div>

              <div className="payslip-modal-footer">
                <button 
                  className="btn-primary"
                  onClick={() => handleDownloadPayslip(selectedPayslip)}
                >
                  <i className="fas fa-download"></i> Download PDF
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
    </>
  );
};

export default EmployeeDashboard;