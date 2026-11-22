import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { teamService } from '../services/teamService';
import { organizationService } from '../services/organizationService';
import { branchService } from '../services/branchService';
import { departmentService } from '../services/departmentService';
import './TeamManagement.css';

const TeamManagement = () => {
  const { user } = useAuth();
  const [teams, setTeams] = useState([]);
  const [organizations, setOrganizations] = useState([]);
  const [branches, setBranches] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingTeam, setEditingTeam] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [mounted, setMounted] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    code: '',
    organization: '',
    branch: '',
    department: '',
    teamLeader: '',
    description: '',
    goals: [],
    status: 'active',
    communication: {
      slackChannel: '',
      email: '',
      meetingSchedule: ''
    }
  });

  useEffect(() => {
    setMounted(true);
    fetchTeams();
    fetchOrganizations();
    fetchBranches();
    fetchDepartments();
  }, []);

  const fetchTeams = async () => {
    try {
      setLoading(true);
      setError('');
      const response = await teamService.getAll();
      console.log('Teams response:', response);
      if (response && response.data && response.data.success) {
        setTeams(response.data.data.teams || response.data.data || []);
      } else {
        console.error('Invalid response format:', response);
        setTeams([]);
        setError('Invalid response from server');
      }
    } catch (err) {
      console.error('Fetch teams error:', err);
      setError('Failed to fetch teams: ' + (err.message || 'Unknown error'));
      setTeams([]);
    } finally {
      setLoading(false);
    }
  };

  const fetchOrganizations = async () => {
    try {
      const response = await organizationService.getAll();
      console.log('Organizations response:', response);
      if (response && response.data && response.data.success) {
        setOrganizations(response.data.data.organizations || response.data.data || []);
      } else {
        console.error('Invalid organizations response:', response);
        setOrganizations([]);
      }
    } catch (err) {
      console.error('Failed to fetch organizations:', err);
      setOrganizations([]);
    }
  };

  const fetchBranches = async () => {
    try {
      const response = await branchService.getAll();
      console.log('Branches response:', response);
      if (response && response.data && response.data.success) {
        setBranches(response.data.data.branches || response.data.data || []);
      } else {
        console.error('Invalid branches response:', response);
        setBranches([]);
      }
    } catch (err) {
      console.error('Failed to fetch branches:', err);
      setBranches([]);
    }
  };

  const fetchDepartments = async () => {
    try {
      const response = await departmentService.getAll();
      console.log('Departments response:', response);
      if (response && response.data && response.data.success) {
        setDepartments(response.data.data.departments || response.data.data || []);
      } else {
        console.error('Invalid departments response:', response);
        setDepartments([]);
      }
    } catch (err) {
      console.error('Failed to fetch departments:', err);
      setDepartments([]);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    
    if (name.includes('.')) {
      const [parent, child] = name.split('.');
      setFormData({
        ...formData,
        [parent]: {
          ...formData[parent],
          [child]: value
        }
      });
    } else {
      setFormData({
        ...formData,
        [name]: value
      });
    }
  };

  const handleGoalChange = (index, field, value) => {
    const newGoals = [...formData.goals];
    newGoals[index] = { ...newGoals[index], [field]: value };
    setFormData({ ...formData, goals: newGoals });
  };

  const addGoal = () => {
    setFormData({
      ...formData,
      goals: [...formData.goals, { title: '', description: '', deadline: '', status: 'pending' }]
    });
  };

  const removeGoal = (index) => {
    setFormData({
      ...formData,
      goals: formData.goals.filter((_, i) => i !== index)
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    try {
      if (editingTeam) {
        await teamService.update(editingTeam._id, formData);
        setSuccess('Team updated successfully');
      } else {
        await teamService.create(formData);
        setSuccess('Team created successfully');
      }
      
      setShowModal(false);
      setEditingTeam(null);
      resetForm();
      fetchTeams();
      
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError(err.response?.data?.error || 'Operation failed');
    }
  };

  const handleEdit = (team) => {
    setEditingTeam(team);
    setFormData({
      name: team.name || '',
      code: team.code || '',
      organization: team.organization?._id || team.organization || '',
      branch: team.branch?._id || team.branch || '',
      department: team.department?._id || team.department || '',
      teamLeader: team.teamLeader?._id || team.teamLeader || '',
      description: team.description || '',
      goals: team.goals || [],
      status: team.status || 'active',
      communication: {
        slackChannel: team.communication?.slackChannel || '',
        email: team.communication?.email || '',
        meetingSchedule: team.communication?.meetingSchedule || ''
      }
    });
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this team?')) return;

    try {
      await teamService.delete(id);
      setSuccess('Team deleted successfully');
      fetchTeams();
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError(err.response?.data?.error || 'Delete failed');
    }
  };

  const handleToggleStatus = async (id) => {
    try {
      await teamService.toggleStatus(id);
      setSuccess('Team status updated');
      fetchTeams();
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError(err.response?.data?.error || 'Status update failed');
    }
  };

  const resetForm = () => {
    setFormData({
      name: '',
      code: '',
      organization: '',
      branch: '',
      department: '',
      teamLeader: '',
      description: '',
      goals: [],
      status: 'active',
      communication: {
        slackChannel: '',
        email: '',
        meetingSchedule: ''
      }
    });
  };

  const openModal = () => {
    resetForm();
    setEditingTeam(null);
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setEditingTeam(null);
    resetForm();
  };

  const getOrganizationName = (orgId) => {
    const org = organizations.find(o => o._id === orgId);
    return org ? org.name : 'Unknown';
  };

  const getBranchName = (branchId) => {
    const branch = branches.find(b => b._id === branchId);
    return branch ? branch.name : 'Unknown';
  };

  const getDepartmentName = (deptId) => {
    const dept = departments.find(d => d._id === deptId);
    return dept ? dept.name : 'Unknown';
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'active': return '#28a745';
      case 'inactive': return '#6c757d';
      case 'suspended': return '#dc3545';
      default: return '#6c757d';
    }
  };

  const getGoalStatusColor = (status) => {
    switch (status) {
      case 'completed': return '#28a745';
      case 'in_progress': return '#ffc107';
      case 'pending': return '#6c757d';
      default: return '#6c757d';
    }
  };

  const filteredTeams = teams.filter(team => {
    const matchesSearch = team.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         team.code.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = filterStatus === 'all' || team.status === filterStatus;
    
    return matchesSearch && matchesStatus;
  });

  const stats = {
    total: teams.length,
    active: teams.filter(t => t.status === 'active').length,
    totalMembers: teams.reduce((sum, t) => sum + (t.members?.length || 0), 0),
    avgProductivity: teams.length > 0 
      ? Math.round(teams.reduce((sum, t) => sum + (t.performanceMetrics?.productivity || 0), 0) / teams.length)
      : 0
  };

  if (!mounted) {
    return (
      <div className="loading">
        <i className="fas fa-spinner fa-spin"></i>
        Loading...
      </div>
    );
  }

  if (user?.role !== 'super_admin' && user?.role !== 'hr_manager' && user?.role !== 'dept_manager') {
    return (
      <div className="access-denied">
        <i className="fas fa-lock"></i>
        <h2>Access Denied</h2>
        <p>You don't have permission to access this page.</p>
      </div>
    );
  }

  return (
    <div className="team-management">
      <div className="page-header">
        <div className="header-content">
          <h1>
            <i className="fas fa-users"></i>
            Team Management
          </h1>
          <p>Manage teams, members, and performance</p>
        </div>
        <button className="btn-primary" onClick={openModal}>
          <i className="fas fa-plus"></i>
          Add Team
        </button>
      </div>

      {/* Statistics Cards */}
      <div className="stats-grid">
        <div className="stat-card blue">
          <div className="stat-icon">
            <i className="fas fa-users"></i>
          </div>
          <div className="stat-info">
            <h3>{stats.total}</h3>
            <p>Total Teams</p>
          </div>
        </div>
        <div className="stat-card green">
          <div className="stat-icon">
            <i className="fas fa-check-circle"></i>
          </div>
          <div className="stat-info">
            <h3>{stats.active}</h3>
            <p>Active Teams</p>
          </div>
        </div>
        <div className="stat-card purple">
          <div className="stat-icon">
            <i className="fas fa-user-friends"></i>
          </div>
          <div className="stat-info">
            <h3>{stats.totalMembers}</h3>
            <p>Total Members</p>
          </div>
        </div>
        <div className="stat-card orange">
          <div className="stat-icon">
            <i className="fas fa-chart-line"></i>
          </div>
          <div className="stat-info">
            <h3>{stats.avgProductivity}%</h3>
            <p>Avg Productivity</p>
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

      {/* Filters */}
      <div className="filters-bar">
        <div className="search-box">
          <i className="fas fa-search"></i>
          <input
            type="text"
            placeholder="Search teams..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <div className="filter-group">
          <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)}>
            <option value="all">All Status</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
            <option value="suspended">Suspended</option>
          </select>
        </div>
      </div>

      {loading ? (
        <div className="loading">
          <i className="fas fa-spinner fa-spin"></i>
          Loading teams...
        </div>
      ) : error ? (
        <div className="error-state">
          <i className="fas fa-exclamation-triangle"></i>
          <h3>Error Loading Teams</h3>
          <p>{error}</p>
          <button className="btn-primary" onClick={fetchTeams}>
            <i className="fas fa-redo"></i>
            Retry
          </button>
        </div>
      ) : (
        <div className="teams-grid">
          {filteredTeams.length === 0 ? (
            <div className="empty-state">
              <i className="fas fa-users"></i>
              <h3>No Teams Found</h3>
              <p>Create your first team to get started</p>
              <button className="btn-primary" onClick={openModal}>
                <i className="fas fa-plus"></i>
                Create Team
              </button>
            </div>
          ) : (
            filteredTeams.map((team) => (
              <div key={team._id} className="team-card">
                <div className="card-header">
                  <div className="team-icon">
                    <i className="fas fa-users"></i>
                  </div>
                  <div className="team-info">
                    <h3>{team.name}</h3>
                    <span className="team-code">{team.code}</span>
                  </div>
                  <div className="team-status">
                    <span 
                      className="status-badge" 
                      style={{ backgroundColor: `${getStatusColor(team.status)}20`, color: getStatusColor(team.status) }}
                    >
                      {team.status}
                    </span>
                  </div>
                </div>

                <div className="card-body">
                  <div className="info-row">
                    <i className="fas fa-building"></i>
                    <span>{getOrganizationName(team.organization)}</span>
                  </div>
                  <div className="info-row">
                    <i className="fas fa-code-branch"></i>
                    <span>{getBranchName(team.branch)}</span>
                  </div>
                  <div className="info-row">
                    <i className="fas fa-sitemap"></i>
                    <span>{getDepartmentName(team.department)}</span>
                  </div>
                  <div className="info-row">
                    <i className="fas fa-user-friends"></i>
                    <span>{team.members?.length || 0} Members</span>
                  </div>
                  
                  {team.performanceMetrics && (
                    <div className="performance-metrics">
                      <div className="metric">
                        <span className="metric-label">Productivity</span>
                        <div className="metric-bar">
                          <div 
                            className="metric-fill" 
                            style={{ width: `${team.performanceMetrics.productivity}%` }}
                          ></div>
                        </div>
                        <span className="metric-value">{team.performanceMetrics.productivity}%</span>
                      </div>
                      <div className="metric">
                        <span className="metric-label">Quality</span>
                        <div className="metric-bar">
                          <div 
                            className="metric-fill" 
                            style={{ width: `${team.performanceMetrics.quality}%` }}
                          ></div>
                        </div>
                        <span className="metric-value">{team.performanceMetrics.quality}%</span>
                      </div>
                      <div className="metric">
                        <span className="metric-label">Collaboration</span>
                        <div className="metric-bar">
                          <div 
                            className="metric-fill" 
                            style={{ width: `${team.performanceMetrics.collaboration}%` }}
                          ></div>
                        </div>
                        <span className="metric-value">{team.performanceMetrics.collaboration}%</span>
                      </div>
                    </div>
                  )}

                  {team.goals && team.goals.length > 0 && (
                    <div className="goals-section">
                      <h4>Goals</h4>
                      <div className="goals-list">
                        {team.goals.slice(0, 2).map((goal, index) => (
                          <div key={index} className="goal-item">
                            <span 
                              className="goal-status"
                              style={{ backgroundColor: `${getGoalStatusColor(goal.status)}20`, color: getGoalStatusColor(goal.status) }}
                            >
                              {goal.status}
                            </span>
                            <span className="goal-title">{goal.title}</span>
                          </div>
                        ))}
                        {team.goals.length > 2 && (
                          <span className="more-goals">+{team.goals.length - 2} more</span>
                        )}
                      </div>
                    </div>
                  )}

                  {team.description && (
                    <div className="description-text">
                      <i className="fas fa-info-circle"></i>
                      <span>{team.description}</span>
                    </div>
                  )}
                </div>

                <div className="card-footer">
                  <button className="btn-icon" onClick={() => handleEdit(team)} title="Edit">
                    <i className="fas fa-edit"></i>
                  </button>
                  <button className="btn-icon" onClick={() => handleToggleStatus(team._id)} title="Toggle Status">
                    <i className="fas fa-power-off"></i>
                  </button>
                  {(user?.role === 'super_admin' || user?.role === 'hr_manager') && (
                    <button className="btn-icon btn-danger" onClick={() => handleDelete(team._id)} title="Delete">
                      <i className="fas fa-trash"></i>
                    </button>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={closeModal}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>{editingTeam ? 'Edit Team' : 'Create Team'}</h2>
              <button className="btn-close" onClick={closeModal}>
                <i className="fas fa-times"></i>
              </button>
            </div>

            <form onSubmit={handleSubmit} className="modal-body">
              <div className="form-section">
                <h3>Basic Information</h3>
                <div className="form-row">
                  <div className="form-group">
                    <label>Team Name *</label>
                    <input
                      type="text"
                      name="name"
                      value={formData.name}
                      onChange={handleInputChange}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label>Team Code *</label>
                    <input
                      type="text"
                      name="code"
                      value={formData.code}
                      onChange={handleInputChange}
                      required
                      placeholder="e.g., TM001"
                      style={{ textTransform: 'uppercase' }}
                    />
                  </div>
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label>Organization *</label>
                    <select name="organization" value={formData.organization} onChange={handleInputChange} required>
                      <option value="">Select Organization</option>
                      {organizations.map(org => (
                        <option key={org._id} value={org._id}>{org.name}</option>
                      ))}
                    </select>
                  </div>
                  <div className="form-group">
                    <label>Branch *</label>
                    <select name="branch" value={formData.branch} onChange={handleInputChange} required>
                      <option value="">Select Branch</option>
                      {branches.filter(b => !formData.organization || b.organization === formData.organization).map(branch => (
                        <option key={branch._id} value={branch._id}>{branch.name}</option>
                      ))}
                    </select>
                  </div>
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label>Department *</label>
                    <select name="department" value={formData.department} onChange={handleInputChange} required>
                      <option value="">Select Department</option>
                      {departments.filter(d => !formData.organization || d.organization === formData.organization).map(dept => (
                        <option key={dept._id} value={dept._id}>{dept.name}</option>
                      ))}
                    </select>
                  </div>
                  <div className="form-group">
                    <label>Status</label>
                    <select name="status" value={formData.status} onChange={handleInputChange}>
                      <option value="active">Active</option>
                      <option value="inactive">Inactive</option>
                      <option value="suspended">Suspended</option>
                    </select>
                  </div>
                </div>
                <div className="form-group">
                  <label>Description</label>
                  <textarea
                    name="description"
                    value={formData.description}
                    onChange={handleInputChange}
                    rows="3"
                    placeholder="Brief description of the team"
                  />
                </div>
              </div>

              <div className="form-section">
                <h3>Goals</h3>
                {formData.goals.map((goal, index) => (
                  <div key={index} className="goal-form-item">
                    <div className="form-row">
                      <div className="form-group">
                        <label>Goal Title</label>
                        <input
                          type="text"
                          value={goal.title}
                          onChange={(e) => handleGoalChange(index, 'title', e.target.value)}
                          placeholder="Goal title"
                        />
                      </div>
                      <div className="form-group">
                        <label>Status</label>
                        <select
                          value={goal.status}
                          onChange={(e) => handleGoalChange(index, 'status', e.target.value)}
                        >
                          <option value="pending">Pending</option>
                          <option value="in_progress">In Progress</option>
                          <option value="completed">Completed</option>
                        </select>
                      </div>
                    </div>
                    <div className="form-row">
                      <div className="form-group">
                        <label>Description</label>
                        <input
                          type="text"
                          value={goal.description}
                          onChange={(e) => handleGoalChange(index, 'description', e.target.value)}
                          placeholder="Goal description"
                        />
                      </div>
                      <div className="form-group">
                        <label>Deadline</label>
                        <input
                          type="date"
                          value={goal.deadline}
                          onChange={(e) => handleGoalChange(index, 'deadline', e.target.value)}
                        />
                      </div>
                    </div>
                    <button type="button" className="btn-remove-goal" onClick={() => removeGoal(index)}>
                      <i className="fas fa-trash"></i> Remove Goal
                    </button>
                  </div>
                ))}
                <button type="button" className="btn-add-goal" onClick={addGoal}>
                  <i className="fas fa-plus"></i> Add Goal
                </button>
              </div>

              <div className="form-section">
                <h3>Communication</h3>
                <div className="form-row">
                  <div className="form-group">
                    <label>Slack Channel</label>
                    <input
                      type="text"
                      name="communication.slackChannel"
                      value={formData.communication.slackChannel}
                      onChange={handleInputChange}
                      placeholder="#team-channel"
                    />
                  </div>
                  <div className="form-group">
                    <label>Team Email</label>
                    <input
                      type="email"
                      name="communication.email"
                      value={formData.communication.email}
                      onChange={handleInputChange}
                      placeholder="team@company.com"
                    />
                  </div>
                </div>
                <div className="form-group">
                  <label>Meeting Schedule</label>
                  <input
                    type="text"
                    name="communication.meetingSchedule"
                    value={formData.communication.meetingSchedule}
                    onChange={handleInputChange}
                    placeholder="Weekly on Mondays at 10 AM"
                  />
                </div>
              </div>

              <div className="modal-footer">
                <button type="button" className="btn-secondary" onClick={closeModal}>
                  Cancel
                </button>
                <button type="submit" className="btn-primary">
                  <i className="fas fa-save"></i>
                  {editingTeam ? 'Update' : 'Create'} Team
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default TeamManagement;
