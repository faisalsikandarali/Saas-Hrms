import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { recruitmentService } from '../services/recruitmentService';
import './RecruitmentManagement.css';

const RecruitmentManagement = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('requisitions');
  const [requisitions, setRequisitions] = useState([]);
  const [jobOpenings, setJobOpenings] = useState([]);
  const [candidates, setCandidates] = useState([]);
  const [applications, setApplications] = useState([]);
  const [interviews, setInterviews] = useState([]);
  const [jobOffers, setJobOffers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    department: '',
    location: '',
    employmentType: 'full_time',
    salaryMin: 0,
    salaryMax: 0,
    requirements: '',
    responsibilities: '',
    status: 'draft'
  });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    if (activeTab === 'requisitions') fetchRequisitions();
    if (activeTab === 'openings') fetchJobOpenings();
    if (activeTab === 'candidates') fetchCandidates();
    if (activeTab === 'applications') fetchApplications();
    if (activeTab === 'interviews') fetchInterviews();
    if (activeTab === 'offers') fetchJobOffers();
  }, [activeTab]);

  const fetchRequisitions = async () => {
    try {
      setLoading(true);
      const response = await recruitmentService.getJobRequisitions();
      if (response.data.success) {
        setRequisitions(response.data.data.requisitions || []);
      }
    } catch (err) {
      setError('Failed to fetch job requisitions');
    } finally {
      setLoading(false);
    }
  };

  const fetchJobOpenings = async () => {
    try {
      setLoading(true);
      const response = await recruitmentService.getJobOpenings();
      if (response.data.success) {
        setJobOpenings(response.data.data.jobOpenings || []);
      }
    } catch (err) {
      setError('Failed to fetch job openings');
    } finally {
      setLoading(false);
    }
  };

  const fetchCandidates = async () => {
    try {
      setLoading(true);
      const response = await recruitmentService.getCandidates();
      if (response.data.success) {
        setCandidates(response.data.data.candidates || []);
      }
    } catch (err) {
      setError('Failed to fetch candidates');
    } finally {
      setLoading(false);
    }
  };

  const fetchApplications = async () => {
    try {
      setLoading(true);
      const response = await recruitmentService.getApplications();
      if (response.data.success) {
        setApplications(response.data.data.applications || []);
      }
    } catch (err) {
      setError('Failed to fetch applications');
    } finally {
      setLoading(false);
    }
  };

  const fetchInterviews = async () => {
    try {
      setLoading(true);
      const response = await recruitmentService.getInterviews();
      if (response.data.success) {
        setInterviews(response.data.data.interviews || []);
      }
    } catch (err) {
      setError('Failed to fetch interviews');
    } finally {
      setLoading(false);
    }
  };

  const fetchJobOffers = async () => {
    try {
      setLoading(true);
      const response = await recruitmentService.getJobOffers();
      if (response.data.success) {
        setJobOffers(response.data.data.jobOffers || []);
      }
    } catch (err) {
      setError('Failed to fetch job offers');
    } finally {
      setLoading(false);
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
      if (activeTab === 'requisitions') {
        await recruitmentService.createJobRequisition(formData);
        setSuccess('Job requisition created successfully');
      } else if (activeTab === 'openings') {
        await recruitmentService.createJobOpening(formData);
        setSuccess('Job opening created successfully');
      } else if (activeTab === 'candidates') {
        await recruitmentService.createCandidate(formData);
        setSuccess('Candidate added successfully');
      }
      setShowModal(false);
      resetForm();
      if (activeTab === 'requisitions') fetchRequisitions();
      if (activeTab === 'openings') fetchJobOpenings();
      if (activeTab === 'candidates') fetchCandidates();
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError(err.response?.data?.error || 'Operation failed');
    }
  };

  const resetForm = () => {
    setFormData({
      title: '',
      description: '',
      department: '',
      location: '',
      employmentType: 'full_time',
      salaryMin: 0,
      salaryMax: 0,
      requirements: '',
      responsibilities: '',
      status: 'draft'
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

  const handleStatusChange = async (id, newStatus) => {
    try {
      if (activeTab === 'requisitions') {
        if (newStatus === 'approved') {
          await recruitmentService.approveJobRequisition(id);
        } else if (newStatus === 'rejected') {
          await recruitmentService.rejectJobRequisition(id);
        } else if (newStatus === 'submitted') {
          await recruitmentService.submitJobRequisition(id);
        }
      } else if (activeTab === 'openings') {
        await recruitmentService.publishJobOpening(id);
      }
      if (activeTab === 'requisitions') fetchRequisitions();
      if (activeTab === 'openings') fetchJobOpenings();
      setSuccess('Status updated successfully');
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to update status');
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'draft': return '#6c757d';
      case 'submitted': return '#4a90e2';
      case 'approved': return '#28a745';
      case 'rejected': return '#dc3545';
      case 'published': return '#17a2b8';
      case 'pending': return '#ffc107';
      case 'in_review': return '#4a90e2';
      case 'interview_scheduled': return '#9b59b6';
      case 'offered': return '#28a745';
      case 'hired': return '#28a745';
      default: return '#6c757d';
    }
  };

  const stats = {
    totalRequisitions: requisitions.length,
    activeOpenings: jobOpenings.filter(j => j.status === 'published').length,
    totalCandidates: candidates.length,
    pendingApplications: applications.filter(a => a.status === 'pending').length
  };

  return (
    <div className="recruitment-management">
      <Link to="/super-admin" className="back-btn">
        <i className="fas fa-arrow-left"></i>
        Back to Dashboard
      </Link>
      
      <div className="page-header">
        <div className="header-content">
          <h1>
            <i className="fas fa-user-plus"></i>
            Recruitment Management
          </h1>
          <p>Manage hiring process and candidate tracking</p>
        </div>
        {(user?.role === 'super_admin' || user?.role === 'hr_manager') && (
          <button className="btn-primary" onClick={openModal}>
            <i className="fas fa-plus"></i>
            {activeTab === 'requisitions' ? 'Add Requisition' : activeTab === 'openings' ? 'Add Opening' : activeTab === 'candidates' ? 'Add Candidate' : 'Add Item'}
          </button>
        )}
      </div>

      {/* Statistics Cards */}
      <div className="stats-grid">
        <div className="stat-card blue">
          <div className="stat-icon">
            <i className="fas fa-file-alt"></i>
          </div>
          <div className="stat-info">
            <h3>{stats.totalRequisitions}</h3>
            <p>Requisitions</p>
          </div>
        </div>
        <div className="stat-card green">
          <div className="stat-icon">
            <i className="fas fa-briefcase"></i>
          </div>
          <div className="stat-info">
            <h3>{stats.activeOpenings}</h3>
            <p>Active Openings</p>
          </div>
        </div>
        <div className="stat-card purple">
          <div className="stat-icon">
            <i className="fas fa-users"></i>
          </div>
          <div className="stat-info">
            <h3>{stats.totalCandidates}</h3>
            <p>Candidates</p>
          </div>
        </div>
        <div className="stat-card orange">
          <div className="stat-icon">
            <i className="fas fa-clock"></i>
          </div>
          <div className="stat-info">
            <h3>{stats.pendingApplications}</h3>
            <p>Pending Applications</p>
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
          className={`tab ${activeTab === 'requisitions' ? 'active' : ''}`}
          onClick={() => setActiveTab('requisitions')}
        >
          <i className="fas fa-file-alt"></i>
          Requisitions
        </button>
        <button 
          className={`tab ${activeTab === 'openings' ? 'active' : ''}`}
          onClick={() => setActiveTab('openings')}
        >
          <i className="fas fa-briefcase"></i>
          Job Openings
        </button>
        <button 
          className={`tab ${activeTab === 'candidates' ? 'active' : ''}`}
          onClick={() => setActiveTab('candidates')}
        >
          <i className="fas fa-users"></i>
          Candidates
        </button>
        <button 
          className={`tab ${activeTab === 'applications' ? 'active' : ''}`}
          onClick={() => setActiveTab('applications')}
        >
          <i className="fas fa-paper-plane"></i>
          Applications
        </button>
        <button 
          className={`tab ${activeTab === 'interviews' ? 'active' : ''}`}
          onClick={() => setActiveTab('interviews')}
        >
          <i className="fas fa-comments"></i>
          Interviews
        </button>
        <button 
          className={`tab ${activeTab === 'offers' ? 'active' : ''}`}
          onClick={() => setActiveTab('offers')}
        >
          <i className="fas fa-handshake"></i>
          Offers
        </button>
      </div>

      {loading ? (
        <div className="loading">
          <i className="fas fa-spinner fa-spin"></i>
          Loading...
        </div>
      ) : (
        <div className="content-area">
          {activeTab === 'requisitions' && (
            <div className="requisitions-table">
              {requisitions.length === 0 ? (
                <div className="empty-state">
                  <i className="fas fa-file-alt"></i>
                  <h3>No Requisitions Found</h3>
                  <p>Create job requisitions to start the hiring process</p>
                </div>
              ) : (
                <table>
                  <thead>
                    <tr>
                      <th>Title</th>
                      <th>Department</th>
                      <th>Requested By</th>
                      <th>Created Date</th>
                      <th>Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {requisitions.map((req) => (
                      <tr key={req._id}>
                        <td>{req.title}</td>
                        <td>{req.department}</td>
                        <td>{req.requestedBy?.name || 'Unknown'}</td>
                        <td>{new Date(req.createdAt).toLocaleDateString()}</td>
                        <td>
                          <span 
                            className="status-badge" 
                            style={{ backgroundColor: `${getStatusColor(req.status)}20`, color: getStatusColor(req.status) }}
                          >
                            {req.status}
                          </span>
                        </td>
                        <td>
                          {req.status === 'draft' && (
                            <button 
                              className="btn-action"
                              onClick={() => handleStatusChange(req._id, 'submitted')}
                            >
                              Submit
                            </button>
                          )}
                          {req.status === 'submitted' && (
                            <>
                              <button 
                                className="btn-action btn-approve"
                                onClick={() => handleStatusChange(req._id, 'approved')}
                              >
                                Approve
                              </button>
                              <button 
                                className="btn-action btn-reject"
                                onClick={() => handleStatusChange(req._id, 'rejected')}
                              >
                                Reject
                              </button>
                            </>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          )}

          {activeTab === 'openings' && (
            <div className="openings-grid">
              {jobOpenings.length === 0 ? (
                <div className="empty-state">
                  <i className="fas fa-briefcase"></i>
                  <h3>No Job Openings Found</h3>
                  <p>Create job openings to attract candidates</p>
                </div>
              ) : (
                jobOpenings.map((opening) => (
                  <div key={opening._id} className="opening-card">
                    <div className="card-header">
                      <div className="opening-icon">
                        <i className="fas fa-briefcase"></i>
                      </div>
                      <div className="opening-info">
                        <h3>{opening.title}</h3>
                        <span className="department">{opening.department}</span>
                      </div>
                      <div className="opening-status">
                        <span 
                          className="status-badge" 
                          style={{ backgroundColor: `${getStatusColor(opening.status)}20`, color: getStatusColor(opening.status) }}
                        >
                          {opening.status}
                        </span>
                      </div>
                    </div>
                    <div className="card-body">
                      <div className="info-row">
                        <i className="fas fa-map-marker-alt"></i>
                        <span>{opening.location}</span>
                      </div>
                      <div className="info-row">
                        <i className="fas fa-clock"></i>
                        <span className="employment-type">{opening.employmentType}</span>
                      </div>
                      <div className="info-row">
                        <i className="fas fa-dollar-sign"></i>
                        <span>{opening.salaryMin} - {opening.salaryMax}</span>
                      </div>
                      {opening.description && (
                        <div className="description-text">
                          <i className="fas fa-info-circle"></i>
                          <span>{opening.description}</span>
                        </div>
                      )}
                    </div>
                    {opening.status === 'draft' && (
                      <div className="card-footer">
                        <button 
                          className="btn-action"
                          onClick={() => handleStatusChange(opening._id, 'published')}
                        >
                          Publish
                        </button>
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
          )}

          {activeTab === 'candidates' && (
            <div className="candidates-grid">
              {candidates.length === 0 ? (
                <div className="empty-state">
                  <i className="fas fa-users"></i>
                  <h3>No Candidates Found</h3>
                  <p>Add candidates to track in the recruitment process</p>
                </div>
              ) : (
                candidates.map((candidate) => (
                  <div key={candidate._id} className="candidate-card">
                    <div className="candidate-avatar">
                      <i className="fas fa-user"></i>
                    </div>
                    <h3>{candidate.firstName} {candidate.lastName}</h3>
                    <p className="email">{candidate.email}</p>
                    <p className="phone">{candidate.phone}</p>
                    <div className="candidate-details">
                      <span className="experience">{candidate.experience} years exp</span>
                      <span className="location">{candidate.location}</span>
                    </div>
                    <span className={`status ${candidate.status}`}>{candidate.status}</span>
                  </div>
                ))
              )}
            </div>
          )}

          {activeTab === 'applications' && (
            <div className="applications-table">
              {applications.length === 0 ? (
                <div className="empty-state">
                  <i className="fas fa-paper-plane"></i>
                  <h3>No Applications Found</h3>
                  <p>Applications will appear here when candidates apply</p>
                </div>
              ) : (
                <table>
                  <thead>
                    <tr>
                      <th>Candidate</th>
                      <th>Position</th>
                      <th>Applied Date</th>
                      <th>Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {applications.map((app) => (
                      <tr key={app._id}>
                        <td>{app.candidate?.name || 'Unknown'}</td>
                        <td>{app.jobOpening?.title || 'Unknown'}</td>
                        <td>{new Date(app.appliedDate).toLocaleDateString()}</td>
                        <td>
                          <span 
                            className="status-badge" 
                            style={{ backgroundColor: `${getStatusColor(app.status)}20`, color: getStatusColor(app.status) }}
                          >
                            {app.status}
                          </span>
                        </td>
                        <td>
                          <button className="btn-action">View</button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          )}

          {activeTab === 'interviews' && (
            <div className="interviews-grid">
              {interviews.length === 0 ? (
                <div className="empty-state">
                  <i className="fas fa-comments"></i>
                  <h3>No Interviews Found</h3>
                  <p>Scheduled interviews will appear here</p>
                </div>
              ) : (
                interviews.map((interview) => (
                  <div key={interview._id} className="interview-card">
                    <div className="card-header">
                      <h3>{interview.type}</h3>
                      <span className="date">{new Date(interview.scheduledDate).toLocaleDateString()}</span>
                    </div>
                    <div className="card-body">
                      <div className="info-row">
                        <i className="fas fa-user"></i>
                        <span>{interview.candidate?.name || 'Unknown'}</span>
                      </div>
                      <div className="info-row">
                        <i className="fas fa-clock"></i>
                        <span>{interview.scheduledTime}</span>
                      </div>
                      <div className="info-row">
                        <i className="fas fa-video"></i>
                        <span>{interview.location}</span>
                      </div>
                      <div className="info-row">
                        <i className="fas fa-users"></i>
                        <span>{interview.interviewers?.length || 0} interviewers</span>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {activeTab === 'offers' && (
            <div className="offers-grid">
              {jobOffers.length === 0 ? (
                <div className="empty-state">
                  <i className="fas fa-handshake"></i>
                  <h3>No Job Offers Found</h3>
                  <p>Job offers will appear here</p>
                </div>
              ) : (
                jobOffers.map((offer) => (
                  <div key={offer._id} className="offer-card">
                    <div className="offer-icon">
                      <i className="fas fa-handshake"></i>
                    </div>
                    <h3>{offer.position}</h3>
                    <p className="candidate">{offer.candidate?.name || 'Unknown'}</p>
                    <div className="offer-details">
                      <div className="detail">
                        <i className="fas fa-dollar-sign"></i>
                        <span>{offer.salary}</span>
                      </div>
                      <div className="detail">
                        <i className="fas fa-calendar"></i>
                        <span>{new Date(offer.startDate).toLocaleDateString()}</span>
                      </div>
                    </div>
                    <span className={`status ${offer.status}`}>{offer.status}</span>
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
                {activeTab === 'requisitions' && 'Add Job Requisition'}
                {activeTab === 'openings' && 'Add Job Opening'}
                {activeTab === 'candidates' && 'Add Candidate'}
              </h2>
              <button className="btn-close" onClick={closeModal}>
                <i className="fas fa-times"></i>
              </button>
            </div>

            <form onSubmit={handleSubmit} className="modal-body">
              <div className="form-section">
                {activeTab === 'candidates' ? (
                  <>
                    <div className="form-row">
                      <div className="form-group">
                        <label>First Name *</label>
                        <input
                          type="text"
                          name="firstName"
                          value={formData.firstName}
                          onChange={handleInputChange}
                          required
                        />
                      </div>
                      <div className="form-group">
                        <label>Last Name *</label>
                        <input
                          type="text"
                          name="lastName"
                          value={formData.lastName}
                          onChange={handleInputChange}
                          required
                        />
                      </div>
                    </div>
                    <div className="form-group">
                      <label>Email *</label>
                      <input
                        type="email"
                        name="email"
                        value={formData.email}
                        onChange={handleInputChange}
                        required
                      />
                    </div>
                    <div className="form-group">
                      <label>Phone</label>
                      <input
                        type="tel"
                        name="phone"
                        value={formData.phone}
                        onChange={handleInputChange}
                      />
                    </div>
                    <div className="form-row">
                      <div className="form-group">
                        <label>Experience (years)</label>
                        <input
                          type="number"
                          name="experience"
                          value={formData.experience}
                          onChange={handleInputChange}
                        />
                      </div>
                      <div className="form-group">
                        <label>Location</label>
                        <input
                          type="text"
                          name="location"
                          value={formData.location}
                          onChange={handleInputChange}
                        />
                      </div>
                    </div>
                  </>
                ) : (
                  <>
                    <div className="form-group">
                      <label>Title/Position *</label>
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
                    <div className="form-row">
                      <div className="form-group">
                        <label>Department</label>
                        <input
                          type="text"
                          name="department"
                          value={formData.department}
                          onChange={handleInputChange}
                        />
                      </div>
                      <div className="form-group">
                        <label>Location</label>
                        <input
                          type="text"
                          name="location"
                          value={formData.location}
                          onChange={handleInputChange}
                        />
                      </div>
                    </div>
                    <div className="form-row">
                      <div className="form-group">
                        <label>Employment Type</label>
                        <select name="employmentType" value={formData.employmentType} onChange={handleInputChange}>
                          <option value="full_time">Full Time</option>
                          <option value="part_time">Part Time</option>
                          <option value="contract">Contract</option>
                          <option value="internship">Internship</option>
                        </select>
                      </div>
                      <div className="form-group">
                        <label>Status</label>
                        <select name="status" value={formData.status} onChange={handleInputChange}>
                          <option value="draft">Draft</option>
                          <option value="published">Published</option>
                          <option value="closed">Closed</option>
                        </select>
                      </div>
                    </div>
                    <div className="form-row">
                      <div className="form-group">
                        <label>Min Salary</label>
                        <input
                          type="number"
                          name="salaryMin"
                          value={formData.salaryMin}
                          onChange={handleInputChange}
                        />
                      </div>
                      <div className="form-group">
                        <label>Max Salary</label>
                        <input
                          type="number"
                          name="salaryMax"
                          value={formData.salaryMax}
                          onChange={handleInputChange}
                        />
                      </div>
                    </div>
                    <div className="form-group">
                      <label>Requirements</label>
                      <textarea
                        name="requirements"
                        value={formData.requirements}
                        onChange={handleInputChange}
                        rows="3"
                      />
                    </div>
                    <div className="form-group">
                      <label>Responsibilities</label>
                      <textarea
                        name="responsibilities"
                        value={formData.responsibilities}
                        onChange={handleInputChange}
                        rows="3"
                      />
                    </div>
                  </>
                )}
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

export default RecruitmentManagement;
