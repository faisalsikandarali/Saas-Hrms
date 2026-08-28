import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { trainingService } from '../services/trainingService';
import { employeeService } from '../services/employeeService';
import './TrainingManagement.css';

const TrainingManagement = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('trainings');
  const [trainings, setTrainings] = useState([]);
  const [enrollments, setEnrollments] = useState([]);
  const [certifications, setCertifications] = useState([]);
  const [learningPaths, setLearningPaths] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    instructor: '',
    startDate: '',
    endDate: '',
    location: '',
    capacity: 0,
    enrolled: 0,
    category: 'technical',
    status: 'scheduled'
  });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    if (activeTab === 'trainings') fetchTrainings();
    if (activeTab === 'enrollments') fetchEnrollments();
    if (activeTab === 'certifications') fetchCertifications();
    if (activeTab === 'learning-paths') fetchLearningPaths();
    fetchEmployees();
  }, [activeTab]);

  const fetchTrainings = async () => {
    try {
      setLoading(true);
      const response = await trainingService.getTrainings();
      if (response.data.success) {
        setTrainings(response.data.data.trainings || []);
      }
    } catch (err) {
      setError('Failed to fetch trainings');
    } finally {
      setLoading(false);
    }
  };

  const fetchEnrollments = async () => {
    try {
      setLoading(true);
      const response = await trainingService.getEnrollments();
      if (response.data.success) {
        setEnrollments(response.data.data.enrollments || []);
      }
    } catch (err) {
      setError('Failed to fetch enrollments');
    } finally {
      setLoading(false);
    }
  };

  const fetchCertifications = async () => {
    try {
      setLoading(true);
      const response = await trainingService.getCertifications();
      if (response.data.success) {
        setCertifications(response.data.data.certifications || []);
      }
    } catch (err) {
      setError('Failed to fetch certifications');
    } finally {
      setLoading(false);
    }
  };

  const fetchLearningPaths = async () => {
    try {
      setLoading(true);
      const response = await trainingService.getLearningPaths();
      if (response.data.success) {
        setLearningPaths(response.data.data.learningPaths || []);
      }
    } catch (err) {
      setError('Failed to fetch learning paths');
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
      if (activeTab === 'trainings') {
        await trainingService.createTraining(formData);
        setSuccess('Training created successfully');
      } else if (activeTab === 'learning-paths') {
        await trainingService.createLearningPath(formData);
        setSuccess('Learning path created successfully');
      }
      setShowModal(false);
      resetForm();
      if (activeTab === 'trainings') fetchTrainings();
      if (activeTab === 'learning-paths') fetchLearningPaths();
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError(err.response?.data?.error || 'Operation failed');
    }
  };

  const resetForm = () => {
    setFormData({
      title: '',
      description: '',
      instructor: '',
      startDate: '',
      endDate: '',
      location: '',
      capacity: 0,
      enrolled: 0,
      category: 'technical',
      status: 'scheduled'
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

  const getEmployeeName = (empId) => {
    const emp = employees.find(e => e._id === empId);
    return emp ? `${emp.firstName} ${emp.lastName}` : 'Unknown';
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'scheduled': return '#4a90e2';
      case 'in_progress': return '#28a745';
      case 'completed': return '#6c757d';
      case 'cancelled': return '#dc3545';
      default: return '#6c757d';
    }
  };

  const stats = {
    totalTrainings: trainings.length,
    activeTrainings: trainings.filter(t => t.status === 'in_progress').length,
    totalEnrollments: enrollments.length,
    totalCertifications: certifications.length
  };

  return (
    <div className="training-management">
      <Link to="/super-admin" className="back-btn">
        <i className="fas fa-arrow-left"></i>
        Back to Dashboard
      </Link>
      
      <div className="page-header">
        <div className="header-content">
          <h1>
            <i className="fas fa-graduation-cap"></i>
            Training Management
          </h1>
          <p>Manage training programs and employee development</p>
        </div>
        {(user?.role === 'super_admin' || user?.role === 'hr_manager') && (
          <button className="btn-primary" onClick={openModal}>
            <i className="fas fa-plus"></i>
            {activeTab === 'trainings' ? 'Add Training' : activeTab === 'learning-paths' ? 'Add Learning Path' : 'Add Item'}
          </button>
        )}
      </div>

      {/* Statistics Cards */}
      <div className="stats-grid">
        <div className="stat-card blue">
          <div className="stat-icon">
            <i className="fas fa-chalkboard-teacher"></i>
          </div>
          <div className="stat-info">
            <h3>{stats.totalTrainings}</h3>
            <p>Total Trainings</p>
          </div>
        </div>
        <div className="stat-card green">
          <div className="stat-icon">
            <i className="fas fa-play-circle"></i>
          </div>
          <div className="stat-info">
            <h3>{stats.activeTrainings}</h3>
            <p>Active</p>
          </div>
        </div>
        <div className="stat-card purple">
          <div className="stat-icon">
            <i className="fas fa-user-check"></i>
          </div>
          <div className="stat-info">
            <h3>{stats.totalEnrollments}</h3>
            <p>Enrollments</p>
          </div>
        </div>
        <div className="stat-card orange">
          <div className="stat-icon">
            <i className="fas fa-certificate"></i>
          </div>
          <div className="stat-info">
            <h3>{stats.totalCertifications}</h3>
            <p>Certifications</p>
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
          className={`tab ${activeTab === 'trainings' ? 'active' : ''}`}
          onClick={() => setActiveTab('trainings')}
        >
          <i className="fas fa-chalkboard-teacher"></i>
          Trainings
        </button>
        <button 
          className={`tab ${activeTab === 'enrollments' ? 'active' : ''}`}
          onClick={() => setActiveTab('enrollments')}
        >
          <i className="fas fa-user-check"></i>
          Enrollments
        </button>
        <button 
          className={`tab ${activeTab === 'certifications' ? 'active' : ''}`}
          onClick={() => setActiveTab('certifications')}
        >
          <i className="fas fa-certificate"></i>
          Certifications
        </button>
        <button 
          className={`tab ${activeTab === 'learning-paths' ? 'active' : ''}`}
          onClick={() => setActiveTab('learning-paths')}
        >
          <i className="fas fa-route"></i>
          Learning Paths
        </button>
      </div>

      {loading ? (
        <div className="loading">
          <i className="fas fa-spinner fa-spin"></i>
          Loading...
        </div>
      ) : (
        <div className="content-area">
          {activeTab === 'trainings' && (
            <div className="trainings-grid">
              {trainings.length === 0 ? (
                <div className="empty-state">
                  <i className="fas fa-chalkboard-teacher"></i>
                  <h3>No Trainings Found</h3>
                  <p>Create training programs to develop employee skills</p>
                </div>
              ) : (
                trainings.map((training) => (
                  <div key={training._id} className="training-card">
                    <div className="card-header">
                      <div className="training-icon">
                        <i className="fas fa-chalkboard-teacher"></i>
                      </div>
                      <div className="training-info">
                        <h3>{training.title}</h3>
                        <span className="instructor">{training.instructor}</span>
                      </div>
                      <div className="training-status">
                        <span 
                          className="status-badge" 
                          style={{ backgroundColor: `${getStatusColor(training.status)}20`, color: getStatusColor(training.status) }}
                        >
                          {training.status}
                        </span>
                      </div>
                    </div>
                    <div className="card-body">
                      <div className="info-row">
                        <i className="fas fa-calendar"></i>
                        <span>{new Date(training.startDate).toLocaleDateString()} - {new Date(training.endDate).toLocaleDateString()}</span>
                      </div>
                      <div className="info-row">
                        <i className="fas fa-map-marker-alt"></i>
                        <span>{training.location}</span>
                      </div>
                      <div className="info-row">
                        <i className="fas fa-users"></i>
                        <span>{training.enrolled} / {training.capacity} enrolled</span>
                      </div>
                      <div className="info-row">
                        <i className="fas fa-tag"></i>
                        <span className="category">{training.category}</span>
                      </div>
                      {training.description && (
                        <div className="description-text">
                          <i className="fas fa-info-circle"></i>
                          <span>{training.description}</span>
                        </div>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {activeTab === 'enrollments' && (
            <div className="enrollments-table">
              {enrollments.length === 0 ? (
                <div className="empty-state">
                  <i className="fas fa-user-check"></i>
                  <h3>No Enrollments Found</h3>
                  <p>Enroll employees in training programs</p>
                </div>
              ) : (
                <table>
                  <thead>
                    <tr>
                      <th>Employee</th>
                      <th>Training</th>
                      <th>Enrolled Date</th>
                      <th>Progress</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {enrollments.map((enrollment) => (
                      <tr key={enrollment._id}>
                        <td>{getEmployeeName(enrollment.employee)}</td>
                        <td>{enrollment.training?.title || 'Unknown'}</td>
                        <td>{new Date(enrollment.enrolledAt).toLocaleDateString()}</td>
                        <td>
                          <div className="progress-bar">
                            <div 
                              className="progress-fill" 
                              style={{ width: `${enrollment.progress}%` }}
                            ></div>
                          </div>
                          <span className="progress-text">{enrollment.progress}%</span>
                        </td>
                        <td>
                          <span className={`status ${enrollment.status}`}>{enrollment.status}</span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          )}

          {activeTab === 'certifications' && (
            <div className="certifications-grid">
              {certifications.length === 0 ? (
                <div className="empty-state">
                  <i className="fas fa-certificate"></i>
                  <h3>No Certifications Found</h3>
                  <p>Track employee certifications</p>
                </div>
              ) : (
                certifications.map((cert) => (
                  <div key={cert._id} className="cert-card">
                    <div className="cert-icon">
                      <i className="fas fa-certificate"></i>
                    </div>
                    <h3>{cert.name}</h3>
                    <p className="issuer">{cert.issuingOrganization}</p>
                    <div className="cert-dates">
                      <span>Issued: {new Date(cert.issueDate).toLocaleDateString()}</span>
                      {cert.expiryDate && (
                        <span>Expires: {new Date(cert.expiryDate).toLocaleDateString()}</span>
                      )}
                    </div>
                    <span className={`status ${cert.status}`}>{cert.status}</span>
                  </div>
                ))
              )}
            </div>
          )}

          {activeTab === 'learning-paths' && (
            <div className="learning-paths-grid">
              {learningPaths.length === 0 ? (
                <div className="empty-state">
                  <i className="fas fa-route"></i>
                  <h3>No Learning Paths Found</h3>
                  <p>Create learning paths for structured development</p>
                </div>
              ) : (
                learningPaths.map((path) => (
                  <div key={path._id} className="path-card">
                    <div className="card-header">
                      <h3>{path.name}</h3>
                      <span className="level">{path.level}</span>
                    </div>
                    <div className="card-body">
                      <p className="description">{path.description}</p>
                      <div className="path-stats">
                        <div className="stat">
                          <i className="fas fa-book"></i>
                          <span>{path.totalCourses} courses</span>
                        </div>
                        <div className="stat">
                          <i className="fas fa-clock"></i>
                          <span>{path.estimatedHours} hours</span>
                        </div>
                        <div className="stat">
                          <i className="fas fa-users"></i>
                          <span>{path.enrolledCount} enrolled</span>
                        </div>
                      </div>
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
                {activeTab === 'trainings' && 'Add Training'}
                {activeTab === 'learning-paths' && 'Add Learning Path'}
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
                {activeTab === 'trainings' && (
                  <>
                    <div className="form-group">
                      <label>Instructor</label>
                      <input
                        type="text"
                        name="instructor"
                        value={formData.instructor}
                        onChange={handleInputChange}
                      />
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
                    <div className="form-row">
                      <div className="form-group">
                        <label>Location</label>
                        <input
                          type="text"
                          name="location"
                          value={formData.location}
                          onChange={handleInputChange}
                        />
                      </div>
                      <div className="form-group">
                        <label>Capacity</label>
                        <input
                          type="number"
                          name="capacity"
                          value={formData.capacity}
                          onChange={handleInputChange}
                        />
                      </div>
                    </div>
                  </>
                )}
                <div className="form-group">
                  <label>Category</label>
                  <select name="category" value={formData.category} onChange={handleInputChange}>
                    <option value="technical">Technical</option>
                    <option value="soft_skills">Soft Skills</option>
                    <option value="compliance">Compliance</option>
                    <option value="leadership">Leadership</option>
                    <option value="safety">Safety</option>
                  </select>
                </div>
                <div className="form-group">
                  <label>Status</label>
                  <select name="status" value={formData.status} onChange={handleInputChange}>
                    <option value="scheduled">Scheduled</option>
                    <option value="in_progress">In Progress</option>
                    <option value="completed">Completed</option>
                    <option value="cancelled">Cancelled</option>
                  </select>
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

export default TrainingManagement;
