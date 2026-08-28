import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { settingsService } from '../services/settingsService';
import './SettingsManagement.css';

const SettingsManagement = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('general');
  const [settings, setSettings] = useState([]);
  const [leavePolicies, setLeavePolicies] = useState([]);
  const [holidayCalendars, setHolidayCalendars] = useState([]);
  const [dashboardConfigs, setDashboardConfigs] = useState([]);
  const [auditLogs, setAuditLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    category: 'general',
    key: '',
    value: '',
    description: ''
  });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    if (activeTab === 'general') fetchSettings();
    if (activeTab === 'leave-policies') fetchLeavePolicies();
    if (activeTab === 'holidays') fetchHolidayCalendars();
    if (activeTab === 'dashboard') fetchDashboardConfigs();
    if (activeTab === 'audit') fetchAuditLogs();
  }, [activeTab]);

  const fetchSettings = async () => {
    try {
      setLoading(true);
      const response = await settingsService.getSettings();
      if (response.data.success) {
        setSettings(response.data.data.settings || []);
      }
    } catch (err) {
      setError('Failed to fetch settings');
    } finally {
      setLoading(false);
    }
  };

  const fetchLeavePolicies = async () => {
    try {
      setLoading(true);
      const response = await settingsService.getLeavePolicies();
      if (response.data.success) {
        setLeavePolicies(response.data.data.leavePolicies || []);
      }
    } catch (err) {
      setError('Failed to fetch leave policies');
    } finally {
      setLoading(false);
    }
  };

  const fetchHolidayCalendars = async () => {
    try {
      setLoading(true);
      const response = await settingsService.getHolidayCalendars();
      if (response.data.success) {
        setHolidayCalendars(response.data.data.holidayCalendars || []);
      }
    } catch (err) {
      setError('Failed to fetch holiday calendars');
    } finally {
      setLoading(false);
    }
  };

  const fetchDashboardConfigs = async () => {
    try {
      setLoading(true);
      const response = await settingsService.getDashboardConfigs();
      if (response.data.success) {
        setDashboardConfigs(response.data.data.dashboardConfigs || []);
      }
    } catch (err) {
      setError('Failed to fetch dashboard configs');
    } finally {
      setLoading(false);
    }
  };

  const fetchAuditLogs = async () => {
    try {
      setLoading(true);
      const response = await settingsService.getAuditLogs();
      if (response.data.success) {
        setAuditLogs(response.data.data.auditLogs || []);
      }
    } catch (err) {
      setError('Failed to fetch audit logs');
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
      if (activeTab === 'leave-policies') {
        await settingsService.createLeavePolicy(formData);
        setSuccess('Leave policy created successfully');
      } else if (activeTab === 'holidays') {
        await settingsService.createHolidayCalendar(formData);
        setSuccess('Holiday calendar created successfully');
      } else if (activeTab === 'dashboard') {
        await settingsService.createDashboardConfig(formData);
        setSuccess('Dashboard config created successfully');
      }
      setShowModal(false);
      resetForm();
      if (activeTab === 'leave-policies') fetchLeavePolicies();
      if (activeTab === 'holidays') fetchHolidayCalendars();
      if (activeTab === 'dashboard') fetchDashboardConfigs();
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError(err.response?.data?.error || 'Operation failed');
    }
  };

  const resetForm = () => {
    setFormData({
      name: '',
      category: 'general',
      key: '',
      value: '',
      description: ''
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

  const handleUpdateSetting = async (setting) => {
    try {
      await settingsService.updateSetting(
        setting.organization,
        setting.category,
        setting.key,
        { value: setting.value }
      );
      setSuccess('Setting updated successfully');
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError('Failed to update setting');
    }
  };

  const stats = {
    totalSettings: settings.length,
    leavePolicies: leavePolicies.length,
    holidayCalendars: holidayCalendars.length,
    auditLogs: auditLogs.length
  };

  return (
    <div className="settings-management">
      <Link to="/super-admin" className="back-btn">
        <i className="fas fa-arrow-left"></i>
        Back to Dashboard
      </Link>
      
      <div className="page-header">
        <div className="header-content">
          <h1>
            <i className="fas fa-cog"></i>
            Settings Management
          </h1>
          <p>Configure system settings and preferences</p>
        </div>
        {(user?.role === 'super_admin' || user?.role === 'hr_manager') && (
          (activeTab === 'leave-policies' || activeTab === 'holidays' || activeTab === 'dashboard') && (
            <button className="btn-primary" onClick={openModal}>
              <i className="fas fa-plus"></i>
              {activeTab === 'leave-policies' ? 'Add Policy' : activeTab === 'holidays' ? 'Add Calendar' : 'Add Config'}
            </button>
          )
        )}
      </div>

      {/* Statistics Cards */}
      <div className="stats-grid">
        <div className="stat-card blue">
          <div className="stat-icon">
            <i className="fas fa-sliders-h"></i>
          </div>
          <div className="stat-info">
            <h3>{stats.totalSettings}</h3>
            <p>Settings</p>
          </div>
        </div>
        <div className="stat-card green">
          <div className="stat-icon">
            <i className="fas fa-calendar-alt"></i>
          </div>
          <div className="stat-info">
            <h3>{stats.leavePolicies}</h3>
            <p>Leave Policies</p>
          </div>
        </div>
        <div className="stat-card purple">
          <div className="stat-icon">
            <i className="fas fa-holly-berry"></i>
          </div>
          <div className="stat-info">
            <h3>{stats.holidayCalendars}</h3>
            <p>Holiday Calendars</p>
          </div>
        </div>
        <div className="stat-card orange">
          <div className="stat-icon">
            <i className="fas fa-history"></i>
          </div>
          <div className="stat-info">
            <h3>{stats.auditLogs}</h3>
            <p>Audit Logs</p>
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
          className={`tab ${activeTab === 'general' ? 'active' : ''}`}
          onClick={() => setActiveTab('general')}
        >
          <i className="fas fa-sliders-h"></i>
          General Settings
        </button>
        <button 
          className={`tab ${activeTab === 'leave-policies' ? 'active' : ''}`}
          onClick={() => setActiveTab('leave-policies')}
        >
          <i className="fas fa-calendar-alt"></i>
          Leave Policies
        </button>
        <button 
          className={`tab ${activeTab === 'holidays' ? 'active' : ''}`}
          onClick={() => setActiveTab('holidays')}
        >
          <i className="fas fa-holly-berry"></i>
          Holiday Calendars
        </button>
        <button 
          className={`tab ${activeTab === 'dashboard' ? 'active' : ''}`}
          onClick={() => setActiveTab('dashboard')}
        >
          <i className="fas fa-th-large"></i>
          Dashboard Config
        </button>
        <button 
          className={`tab ${activeTab === 'audit' ? 'active' : ''}`}
          onClick={() => setActiveTab('audit')}
        >
          <i className="fas fa-history"></i>
          Audit Logs
        </button>
      </div>

      {loading ? (
        <div className="loading">
          <i className="fas fa-spinner fa-spin"></i>
          Loading...
        </div>
      ) : (
        <div className="content-area">
          {activeTab === 'general' && (
            <div className="settings-table">
              {settings.length === 0 ? (
                <div className="empty-state">
                  <i className="fas fa-sliders-h"></i>
                  <h3>No Settings Found</h3>
                  <p>System settings will appear here</p>
                </div>
              ) : (
                <table>
                  <thead>
                    <tr>
                      <th>Category</th>
                      <th>Key</th>
                      <th>Value</th>
                      <th>Description</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {settings.map((setting) => (
                      <tr key={setting._id}>
                        <td>{setting.category}</td>
                        <td>{setting.key}</td>
                        <td>
                          <input
                            type="text"
                            value={setting.value}
                            onChange={(e) => {
                              const updated = settings.map(s => 
                                s._id === setting._id ? { ...s, value: e.target.value } : s
                              );
                              setSettings(updated);
                            }}
                            className="setting-input"
                          />
                        </td>
                        <td>{setting.description}</td>
                        <td>
                          <button 
                            className="btn-action"
                            onClick={() => handleUpdateSetting(setting)}
                          >
                            Save
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          )}

          {activeTab === 'leave-policies' && (
            <div className="policies-grid">
              {leavePolicies.length === 0 ? (
                <div className="empty-state">
                  <i className="fas fa-calendar-alt"></i>
                  <h3>No Leave Policies Found</h3>
                  <p>Create leave policies to manage employee leave entitlements</p>
                </div>
              ) : (
                leavePolicies.map((policy) => (
                  <div key={policy._id} className="policy-card">
                    <div className="card-header">
                      <div className="policy-icon">
                        <i className="fas fa-calendar-alt"></i>
                      </div>
                      <div className="policy-info">
                        <h3>{policy.name}</h3>
                        <span className="policy-type">{policy.leaveType}</span>
                      </div>
                    </div>
                    <div className="card-body">
                      <div className="info-row">
                        <i className="fas fa-clock"></i>
                        <span>{policy.daysPerYear} days/year</span>
                      </div>
                      <div className="info-row">
                        <i className="fas fa-redo"></i>
                        <span>Carry forward: {policy.carryForward} days</span>
                      </div>
                      <div className="info-row">
                        <i className="fas fa-balance-scale"></i>
                        <span>Max accumulation: {policy.maxAccumulation} days</span>
                      </div>
                      {policy.description && (
                        <div className="description-text">
                          <i className="fas fa-info-circle"></i>
                          <span>{policy.description}</span>
                        </div>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {activeTab === 'holidays' && (
            <div className="calendars-grid">
              {holidayCalendars.length === 0 ? (
                <div className="empty-state">
                  <i className="fas fa-holly-berry"></i>
                  <h3>No Holiday Calendars Found</h3>
                  <p>Create holiday calendars to manage company holidays</p>
                </div>
              ) : (
                holidayCalendars.map((calendar) => (
                  <div key={calendar._id} className="calendar-card">
                    <div className="card-header">
                      <h3>{calendar.name}</h3>
                      <span className="year">{calendar.year}</span>
                    </div>
                    <div className="card-body">
                      <div className="info-row">
                        <i className="fas fa-calendar"></i>
                        <span>{calendar.holidays?.length || 0} holidays</span>
                      </div>
                      <div className="info-row">
                        <i className="fas fa-building"></i>
                        <span>{calendar.organization}</span>
                      </div>
                      {calendar.description && (
                        <div className="description-text">
                          <i className="fas fa-info-circle"></i>
                          <span>{calendar.description}</span>
                        </div>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {activeTab === 'dashboard' && (
            <div className="configs-grid">
              {dashboardConfigs.length === 0 ? (
                <div className="empty-state">
                  <i className="fas fa-th-large"></i>
                  <h3>No Dashboard Configs Found</h3>
                  <p>Create dashboard configurations to customize user dashboards</p>
                </div>
              ) : (
                dashboardConfigs.map((config) => (
                  <div key={config._id} className="config-card">
                    <div className="card-header">
                      <h3>{config.name}</h3>
                      <span className="role">{config.role}</span>
                    </div>
                    <div className="card-body">
                      <div className="info-row">
                        <i className="fas fa-th"></i>
                        <span>{config.widgets?.length || 0} widgets</span>
                      </div>
                      <div className="info-row">
                        <i className="fas fa-columns"></i>
                        <span>{config.layout}</span>
                      </div>
                      {config.description && (
                        <div className="description-text">
                          <i className="fas fa-info-circle"></i>
                          <span>{config.description}</span>
                        </div>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {activeTab === 'audit' && (
            <div className="audit-logs-table">
              {auditLogs.length === 0 ? (
                <div className="empty-state">
                  <i className="fas fa-history"></i>
                  <h3>No Audit Logs Found</h3>
                  <p>Audit logs will appear here</p>
                </div>
              ) : (
                <table>
                  <thead>
                    <tr>
                      <th>User</th>
                      <th>Action</th>
                      <th>Entity</th>
                      <th>Timestamp</th>
                      <th>IP Address</th>
                    </tr>
                  </thead>
                  <tbody>
                    {auditLogs.map((log) => (
                      <tr key={log._id}>
                        <td>{log.user?.name || 'Unknown'}</td>
                        <td>{log.action}</td>
                        <td>{log.entityType}</td>
                        <td>{new Date(log.timestamp).toLocaleString()}</td>
                        <td>{log.ipAddress}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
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
                {activeTab === 'leave-policies' && 'Add Leave Policy'}
                {activeTab === 'holidays' && 'Add Holiday Calendar'}
                {activeTab === 'dashboard' && 'Add Dashboard Config'}
              </h2>
              <button className="btn-close" onClick={closeModal}>
                <i className="fas fa-times"></i>
              </button>
            </div>

            <form onSubmit={handleSubmit} className="modal-body">
              <div className="form-section">
                <div className="form-group">
                  <label>Name *</label>
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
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
                {activeTab === 'leave-policies' && (
                  <>
                    <div className="form-group">
                      <label>Leave Type</label>
                      <select name="leaveType" value={formData.leaveType} onChange={handleInputChange}>
                        <option value="annual">Annual Leave</option>
                        <option value="sick">Sick Leave</option>
                        <option value="maternity">Maternity Leave</option>
                        <option value="paternity">Paternity Leave</option>
                        <option value="personal">Personal Leave</option>
                      </select>
                    </div>
                    <div className="form-row">
                      <div className="form-group">
                        <label>Days Per Year</label>
                        <input
                          type="number"
                          name="daysPerYear"
                          value={formData.daysPerYear}
                          onChange={handleInputChange}
                        />
                      </div>
                      <div className="form-group">
                        <label>Carry Forward</label>
                        <input
                          type="number"
                          name="carryForward"
                          value={formData.carryForward}
                          onChange={handleInputChange}
                        />
                      </div>
                    </div>
                  </>
                )}
                {activeTab === 'holidays' && (
                  <>
                    <div className="form-group">
                      <label>Year</label>
                      <input
                        type="number"
                        name="year"
                        value={formData.year}
                        onChange={handleInputChange}
                      />
                    </div>
                    <div className="form-group">
                      <label>Organization</label>
                      <input
                        type="text"
                        name="organization"
                        value={formData.organization}
                        onChange={handleInputChange}
                      />
                    </div>
                  </>
                )}
                {activeTab === 'dashboard' && (
                  <>
                    <div className="form-group">
                      <label>Role</label>
                      <select name="role" value={formData.role} onChange={handleInputChange}>
                        <option value="super_admin">Super Admin</option>
                        <option value="hr_manager">HR Manager</option>
                        <option value="dept_manager">Department Manager</option>
                        <option value="employee">Employee</option>
                      </select>
                    </div>
                    <div className="form-group">
                      <label>Layout</label>
                      <select name="layout" value={formData.layout} onChange={handleInputChange}>
                        <option value="default">Default</option>
                        <option value="compact">Compact</option>
                        <option value="detailed">Detailed</option>
                      </select>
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

export default SettingsManagement;
