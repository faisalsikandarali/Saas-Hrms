import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { performanceService } from '../services/performanceService';
import { employeeService } from '../services/employeeService';
import UserAvatar from '../components/UserAvatar';
import './PerformanceManagement.css';

const PerformanceManagement = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('goals');
  const [goals, setGoals] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [kpis, setKPIs] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    employee: '',
    targetValue: 0,
    currentProgress: 0,
    startDate: '',
    endDate: '',
    category: 'individual'
  });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    if (activeTab === 'goals') fetchGoals();
    if (activeTab === 'reviews') fetchReviews();
    if (activeTab === 'kpis') fetchKPIs();
    fetchEmployees();
  }, [activeTab]);

  const fetchGoals = async () => {
    try {
      setLoading(true);
      const response = await performanceService.getGoals();
      if (response.data.success) {
        setGoals(response.data.data.goals || []);
      }
    } catch (err) {
      setError('Failed to fetch goals');
    } finally {
      setLoading(false);
    }
  };

  const fetchReviews = async () => {
    try {
      setLoading(true);
      const response = await performanceService.getPerformanceReviews();
      if (response.data.success) {
        setReviews(response.data.data.reviews || []);
      }
    } catch (err) {
      setError('Failed to fetch reviews');
    } finally {
      setLoading(false);
    }
  };

  const fetchKPIs = async () => {
    try {
      setLoading(true);
      const response = await performanceService.getKPIs();
      if (response.data.success) {
        setKPIs(response.data.data.kpis || []);
      }
    } catch (err) {
      setError('Failed to fetch KPIs');
    } finally {
      setLoading(false);
    }
  };

  const fetchEmployees = async () => {
    try {
      const response = await employeeService.getAll();
      if (response.data.success) {
        setEmployees(response.data.data.employees || []);
      }
    } catch (err) {
      console.error('Failed to fetch employees');
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    try {
      if (activeTab === 'goals') {
        await performanceService.createGoal(formData);
        setSuccess('Goal created successfully');
      } else if (activeTab === 'kpis') {
        await performanceService.createKPI(formData);
        setSuccess('KPI created successfully');
      }
      setShowModal(false);
      resetForm();
      if (activeTab === 'goals') fetchGoals();
      if (activeTab === 'kpis') fetchKPIs();
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError(err.response?.data?.error || 'Operation failed');
    }
  };

  const resetForm = () => {
    setFormData({
      title: '',
      description: '',
      employee: '',
      targetValue: 0,
      currentProgress: 0,
      startDate: '',
      endDate: '',
      category: 'individual'
    });
  };

  const openModal = () => {
    resetForm();
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    resetForm();
  };

  const getEmployeeName = (emp) => {
    if (!emp) return 'Unknown';
    if (typeof emp === 'object') {
      if (emp.fullName) return emp.fullName;
      if (emp.firstName) return `${emp.firstName} ${emp.lastName || ''}`.trim();
      if (emp.name) return emp.name;
    }
    const id = typeof emp === 'object' ? emp._id : emp;
    const found = employees.find(e => e._id === id);
    return found ? `${found.firstName} ${found.lastName}` : 'Unknown';
  };

  const getEmployeePhoto = (emp) => {
    if (!emp) return null;
    if (typeof emp === 'object') {
      if (emp.profilePhoto) return emp.profilePhoto;
      if (emp.user?.avatar) return emp.user.avatar;
    }
    const id = typeof emp === 'object' ? emp._id : emp;
    const found = employees.find(e => e._id === id);
    return found?.profilePhoto || found?.user?.avatar || null;
  };

  const getProgressColor = (progress) => {
    if (progress >= 100) return '#28a745';
    if (progress >= 75) return '#4a90e2';
    if (progress >= 50) return '#ffc107';
    return '#dc3545';
  };

  const stats = {
    totalGoals: goals.length,
    completedGoals: goals.filter(g => g.currentProgress >= 100).length,
    totalReviews: reviews.length,
    pendingReviews: reviews.filter(r => r.status === 'pending').length
  };

  return (
    <div className="performance-management">
      <div className="page-header">
        <div className="header-content">
          <h1>
            <i className="fas fa-chart-bar"></i>
            Performance Management
          </h1>
          <p>Track goals, reviews, and performance metrics</p>
        </div>
        {(user?.role === 'super_admin' || user?.role === 'hr_manager' || user?.role === 'dept_manager') && (
          <button className="btn-primary" onClick={openModal}>
            <i className="fas fa-plus"></i>
            {activeTab === 'goals' ? 'Add Goal' : activeTab === 'kpis' ? 'Add KPI' : 'Create Review'}
          </button>
        )}
      </div>

      {/* Statistics Cards */}
      <div className="stats-grid">
        <div className="stat-card blue">
          <div className="stat-icon">
            <i className="fas fa-bullseye"></i>
          </div>
          <div className="stat-info">
            <h3>{stats.totalGoals}</h3>
            <p>Total Goals</p>
          </div>
        </div>
        <div className="stat-card green">
          <div className="stat-icon">
            <i className="fas fa-check-circle"></i>
          </div>
          <div className="stat-info">
            <h3>{stats.completedGoals}</h3>
            <p>Completed</p>
          </div>
        </div>
        <div className="stat-card purple">
          <div className="stat-icon">
            <i className="fas fa-clipboard-list"></i>
          </div>
          <div className="stat-info">
            <h3>{stats.totalReviews}</h3>
            <p>Total Reviews</p>
          </div>
        </div>
        <div className="stat-card yellow">
          <div className="stat-icon">
            <i className="fas fa-clock"></i>
          </div>
          <div className="stat-info">
            <h3>{stats.pendingReviews}</h3>
            <p>Pending</p>
          </div>
        </div>
      </div>

      {success && (
        <div className="alert alert-success">
          <i className="fas fa-check-circle"></i>
          {success}
        </div>
      )}

      {error && (
        <div className="alert alert-error">
          <i className="fas fa-exclamation-circle"></i>
          {error}
        </div>
      )}

      {/* Tabs */}
      <div className="tabs">
        <button 
          className={`tab ${activeTab === 'goals' ? 'active' : ''}`}
          onClick={() => setActiveTab('goals')}
        >
          <i className="fas fa-bullseye"></i>
          Goals
        </button>
        <button 
          className={`tab ${activeTab === 'reviews' ? 'active' : ''}`}
          onClick={() => setActiveTab('reviews')}
        >
          <i className="fas fa-clipboard-list"></i>
          Reviews
        </button>
        <button 
          className={`tab ${activeTab === 'kpis' ? 'active' : ''}`}
          onClick={() => setActiveTab('kpis')}
        >
          <i className="fas fa-chart-line"></i>
          KPIs
        </button>
      </div>

      {loading ? (
        <div className="loading">
          <i className="fas fa-spinner fa-spin"></i>
          Loading...
        </div>
      ) : (
        <div className="content-area">
          {activeTab === 'goals' && (
            <div className="goals-grid">
              {goals.length === 0 ? (
                <div className="empty-state">
                  <i className="fas fa-bullseye"></i>
                  <h3>No Goals Found</h3>
                  <p>Create goals to track performance</p>
                </div>
              ) : (
                goals.map((goal) => (
                  <div key={goal._id} className="goal-card">
                    <div className="card-header" style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '12px' }}>
                      <div style={{ flex: 1 }}>
                        <h3 style={{ margin: 0, fontSize: '16px' }}>{goal.title}</h3>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '6px' }}>
                          <UserAvatar
                            src={getEmployeePhoto(goal.employee)}
                            name={getEmployeeName(goal.employee)}
                            size="xs"
                          />
                          <span className="employee-name" style={{ fontWeight: 600, fontSize: '13px' }}>{getEmployeeName(goal.employee)}</span>
                        </div>
                      </div>
                    </div>
                    <div className="progress-section">
                      <div className="progress-bar">
                        <div 
                          className="progress-fill" 
                          style={{ width: `${goal.currentProgress}%`, backgroundColor: getProgressColor(goal.currentProgress) }}
                        ></div>
                      </div>
                      <div className="progress-text">{goal.currentProgress}% / {goal.targetValue}%</div>
                    </div>
                    <div className="card-footer">
                      <span className="category">{goal.category}</span>
                      <span className="dates">
                        {new Date(goal.startDate).toLocaleDateString()} - {new Date(goal.endDate).toLocaleDateString()}
                      </span>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {activeTab === 'reviews' && (
            <div className="reviews-table">
              {reviews.length === 0 ? (
                <div className="empty-state">
                  <i className="fas fa-clipboard-list"></i>
                  <h3>No Reviews Found</h3>
                  <p>Create performance reviews</p>
                </div>
              ) : (
                <table>
                  <thead>
                    <tr>
                      <th>Employee</th>
                      <th>Reviewer</th>
                      <th>Period</th>
                      <th>Rating</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {reviews.map((review) => (
                      <tr key={review._id}>
                        <td>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <UserAvatar
                              src={getEmployeePhoto(review.employee)}
                              name={getEmployeeName(review.employee)}
                              size="sm"
                            />
                            <span style={{ fontWeight: 600 }}>{getEmployeeName(review.employee)}</span>
                          </div>
                        </td>
                        <td>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <UserAvatar
                              src={getEmployeePhoto(review.reviewer)}
                              name={getEmployeeName(review.reviewer)}
                              size="sm"
                            />
                            <span>{getEmployeeName(review.reviewer)}</span>
                          </div>
                        </td>
                        <td>{new Date(review.reviewPeriod?.startDate).toLocaleDateString()}</td>
                        <td>
                          <div className="rating">
                            <span className="stars">
                              {'★'.repeat(Math.round(review.overallRating))}
                              {'☆'.repeat(5 - Math.round(review.overallRating))}
                            </span>
                            <span className="score">{review.overallRating}/5</span>
                          </div>
                        </td>
                        <td>
                          <span className={`status ${review.status}`}>{review.status}</span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          )}

          {activeTab === 'kpis' && (
            <div className="kpis-grid">
              {kpis.length === 0 ? (
                <div className="empty-state">
                  <i className="fas fa-chart-line"></i>
                  <h3>No KPIs Found</h3>
                  <p>Create KPIs to measure performance</p>
                </div>
              ) : (
                kpis.map((kpi) => (
                  <div key={kpi._id} className="kpi-card">
                    <div className="card-header">
                      <div>
                        <h3>{kpi.name}</h3>
                        {kpi.employee && (
                          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginTop: '4px' }}>
                            <UserAvatar
                              src={getEmployeePhoto(kpi.employee)}
                              name={getEmployeeName(kpi.employee)}
                              size="xs"
                            />
                            <span style={{ fontSize: '12px', color: '#64748B' }}>{getEmployeeName(kpi.employee)}</span>
                          </div>
                        )}
                      </div>
                      <span className="kpi-metric">{kpi.metric}</span>
                    </div>
                    <div className="kpi-values">
                      <div className="kpi-value">
                        <span className="label">Target</span>
                        <span className="value">{kpi.targetValue}</span>
                      </div>
                      <div className="kpi-value">
                        <span className="label">Actual</span>
                        <span className="value">{kpi.actualValue}</span>
                      </div>
                    </div>
                    <div className="progress-section">
                      <div className="progress-bar">
                        <div 
                          className="progress-fill" 
                          style={{ width: `${(kpi.actualValue / kpi.targetValue) * 100}%`, backgroundColor: getProgressColor((kpi.actualValue / kpi.targetValue) * 100) }}
                        ></div>
                      </div>
                      <div className="progress-text">{Math.round((kpi.actualValue / kpi.targetValue) * 100)}%</div>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      )}

      {/* Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={closeModal}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>
                {activeTab === 'goals' && 'Add Goal'}
                {activeTab === 'kpis' && 'Add KPI'}
              </h2>
              <button className="btn-close" onClick={closeModal}>
                <i className="fas fa-times"></i>
              </button>
            </div>

            <form onSubmit={handleSubmit} className="modal-body">
              <div className="form-section">
                <div className="form-group">
                  <label>Title/Name *</label>
                  <input
                    type="text"
                    name="title"
                    value={formData.title}
                    onChange={handleInputChange}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Description</label>
                  <textarea
                    name="description"
                    value={formData.description}
                    onChange={handleInputChange}
                    rows="3"
                  />
                </div>
                <div className="form-group">
                  <label>Employee *</label>
                  <select name="employee" value={formData.employee} onChange={handleInputChange} required>
                    <option value="">Select Employee</option>
                    {employees.map(emp => (
                      <option key={emp._id} value={emp._id}>{emp.firstName} {emp.lastName}</option>
                    ))}
                  </select>
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label>Target Value *</label>
                    <input
                      type="number"
                      name="targetValue"
                      value={formData.targetValue}
                      onChange={handleInputChange}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label>Current Progress</label>
                    <input
                      type="number"
                      name="currentProgress"
                      value={formData.currentProgress}
                      onChange={handleInputChange}
                    />
                  </div>
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label>Start Date</label>
                    <input
                      type="date"
                      name="startDate"
                      value={formData.startDate}
                      onChange={handleInputChange}
                    />
                  </div>
                  <div className="form-group">
                    <label>End Date</label>
                    <input
                      type="date"
                      name="endDate"
                      value={formData.endDate}
                      onChange={handleInputChange}
                    />
                  </div>
                </div>
              </div>

              <div className="modal-footer">
                <button type="button" className="btn-secondary" onClick={closeModal}>
                  Cancel
                </button>
                <button type="submit" className="btn-primary">
                  <i className="fas fa-save"></i>
                  Save
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default PerformanceManagement;
