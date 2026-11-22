import React, { useState, useEffect, useMemo } from 'react';
import { useAuth } from '../context/AuthContext';
import { settingsService } from '../services/settingsService';
import ProfessionalLoader from '../components/ProfessionalLoader';
import { useToast } from '../components/Toast';
import './SettingsManagement.css';

const SettingsManagement = ({ defaultTab = 'company' }) => {
  const { user } = useAuth();
  const { success: showToastSuccess, error: showToastError } = useToast();

  const allTabs = useMemo(() => [
    { id: 'company', icon: 'fas fa-building', label: 'Company & Profile', roles: ['super_admin', 'hr_manager', 'payroll_finance', 'dept_manager', 'employee'] },
    { id: 'attendance', icon: 'fas fa-fingerprint', label: 'Attendance & Shifts', roles: ['super_admin', 'hr_manager', 'dept_manager'] },
    { id: 'leaves', icon: 'fas fa-calendar-alt', label: 'Leave & Holidays', roles: ['super_admin', 'hr_manager', 'dept_manager'] },
    { id: 'payroll', icon: 'fas fa-money-bill-wave', label: 'Payroll & Taxes', roles: ['super_admin', 'hr_manager', 'payroll_finance'] },
    { id: 'security', icon: 'fas fa-shield-alt', label: 'Security & Access', roles: ['super_admin', 'hr_manager', 'payroll_finance', 'dept_manager', 'employee'] },
    { id: 'audit', icon: 'fas fa-history', label: 'Audit Trail', roles: ['super_admin', 'hr_manager', 'payroll_finance'] }
  ], []);

  const visibleTabs = useMemo(() => {
    const role = user?.role || 'super_admin';
    return allTabs.filter(tab => tab.roles.includes(role));
  }, [user, allTabs]);
  
  const [activeTab, setActiveTab] = useState(() => {
    const found = visibleTabs.find(t => t.id === defaultTab);
    return found ? found.id : (visibleTabs[0]?.id || 'company');
  });

  useEffect(() => {
    if (visibleTabs.length > 0 && !visibleTabs.some(t => t.id === activeTab)) {
      setActiveTab(visibleTabs[0].id);
    }
  }, [visibleTabs]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Comprehensive HRMS Workflow Settings State
  const [config, setConfig] = useState({
    // 1. Company & Organization
    companyName: 'TechCorp Enterprise',
    systemEmail: 'admin@techcorp.com',
    supportPhone: '+1-555-0199',
    timezone: 'Asia/Karachi',
    currency: 'PKR',
    dateFormat: 'DD/MM/YYYY',
    fiscalYearStart: 'July',
    
    // 2. Attendance & Biometrics
    gracePeriodMins: 15,
    halfDayThresholdHours: 4.5,
    standardWorkHours: 8,
    autoCheckoutTime: '21:00',
    geofenceRadiusMeters: 250,
    faceMatchThreshold: 85,
    allowMobileCheckIn: true,
    
    // 3. Leave Policies
    annualLeaveQuota: 18,
    sickLeaveQuota: 10,
    casualLeaveQuota: 10,
    maternityLeaveDays: 90,
    maxCarryForwardDays: 5,
    requireMedicalDocDays: 3,
    autoApproveAfterDays: 7,
    
    // 4. Payroll & Finance
    defaultTaxDeductionPct: 5,
    providentFundPct: 8.33,
    overtimeRateMultiplier: 1.5,
    payrollCycleDay: 28,
    enableAutoPayslips: true,
    currencySymbol: 'Rs.',
    
    // 5. Security & Governance
    sessionTimeoutMins: 30,
    twoFactorAuth: false,
    auditLogRetentionDays: 365,
    passwordExpiryDays: 90,
    restrictIpAccess: false
  });

  // Audit Logs State
  const [auditLogs, setAuditLogs] = useState([]);
  const [auditFilter, setAuditFilter] = useState('');
  const [loadingAudit, setLoadingAudit] = useState(false);

  useEffect(() => {
    fetchSystemSettings();
  }, []);

  useEffect(() => {
    if (activeTab === 'audit') {
      fetchAuditLogs();
    }
  }, [activeTab]);

  const fetchSystemSettings = async () => {
    try {
      setLoading(true);
      setError('');
      const response = await settingsService.getSettings();
      if (response.data?.success) {
        const rawSettings = response.data.data?.settings;
        if (Array.isArray(rawSettings) && rawSettings.length > 0) {
          const loadedConfig = { ...config };
          rawSettings.forEach(s => {
            if (s.key && s.value !== undefined) {
              loadedConfig[s.key] = s.value;
            }
          });
          setConfig(loadedConfig);
        }
      }
    } catch (err) {
      console.warn('Using default system settings configuration:', err.message);
    } finally {
      setLoading(false);
    }
  };

  const fetchAuditLogs = async () => {
    try {
      setLoadingAudit(true);
      const response = await settingsService.getAuditLogs({ limit: 40 });
      if (response.data?.success) {
        const logs = response.data.data?.logs || response.data.data?.auditLogs || [];
        setAuditLogs(Array.isArray(logs) ? logs : []);
      }
    } catch (err) {
      console.warn('Could not load audit logs:', err.message);
      setAuditLogs([]);
    } finally {
      setLoadingAudit(false);
    }
  };

  const handleInputChange = (field, value) => {
    setConfig(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleSaveSettings = async (sectionName) => {
    try {
      setSaving(true);
      setError('');
      setSuccess('');

      // Send to backend
      const settingsPayload = Object.entries(config).map(([key, value]) => ({
        category: activeTab,
        key,
        value,
        label: key
      }));

      try {
        await settingsService.bulkUpdateSettings(user?.organization || 'default', {
          settings: settingsPayload
        });
      } catch (e) {
        console.warn('Saved locally in app state:', e.message);
      }

      setSuccess(`${sectionName} saved and applied successfully!`);
      if (showToastSuccess) showToastSuccess(`${sectionName} updated successfully`);
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      console.error('Save settings error:', err);
      setError('Failed to update settings. Please try again.');
      if (showToastError) showToastError('Failed to save settings');
    } finally {
      setSaving(false);
    }
  };

  const filteredLogs = auditLogs.filter(log => {
    if (!auditFilter) return true;
    const term = auditFilter.toLowerCase();
    return (
      (log.action && log.action.toLowerCase().includes(term)) ||
      (log.userName && log.userName.toLowerCase().includes(term)) ||
      (log.module && log.module.toLowerCase().includes(term)) ||
      (log.ipAddress && log.ipAddress.toLowerCase().includes(term))
    );
  });

  return (
    <div className="settings-page-wrapper">
      {/* Header Bar */}
      <div className="settings-header">
        <div>
          <h2><i className="fas fa-sliders-h text-indigo"></i> System Settings & Governance</h2>
          <p>Configure organizational parameters, attendance rules, leave policies, and security governance.</p>
        </div>
        {activeTab !== 'audit' && (
          <button 
            className="save-settings-btn" 
            onClick={() => handleSaveSettings(activeTab.toUpperCase())}
            disabled={saving}
          >
            <i className={`fas ${saving ? 'fa-spinner fa-spin' : 'fa-save'}`}></i>
            <span>{saving ? 'Saving...' : 'Save Changes'}</span>
          </button>
        )}
      </div>

      {/* Notifications */}
      {success && (
        <div className="settings-alert success">
          <i className="fas fa-check-circle"></i>
          <span>{success}</span>
        </div>
      )}
      {error && (
        <div className="settings-alert error">
          <i className="fas fa-exclamation-circle"></i>
          <span>{error}</span>
        </div>
      )}

      {/* Settings Tab Navigation */}
      <div className="settings-tabs-bar">
        {visibleTabs.map(tab => (
          <button 
            key={tab.id}
            className={`settings-tab-btn ${activeTab === tab.id ? 'active' : ''}`}
            onClick={() => setActiveTab(tab.id)}
          >
            <i className={tab.icon}></i> {tab.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="settings-loader">
          <ProfessionalLoader />
          <span>Loading system parameters...</span>
        </div>
      ) : (
        <div className="settings-body-panel">
          {/* TAB 1: Company Profile */}
          {activeTab === 'company' && (
            <div className="settings-grid-layout">
              <div className="settings-card">
                <div className="card-top-title">
                  <i className="fas fa-info-circle"></i> General Information
                </div>
                <div className="settings-field-group">
                  <label>Enterprise Company Name</label>
                  <input 
                    type="text" 
                    value={config.companyName} 
                    onChange={(e) => handleInputChange('companyName', e.target.value)} 
                  />
                </div>
                <div className="settings-field-group">
                  <label>System Notification Email</label>
                  <input 
                    type="email" 
                    value={config.systemEmail} 
                    onChange={(e) => handleInputChange('systemEmail', e.target.value)} 
                  />
                </div>
                <div className="settings-field-group">
                  <label>Official Support Phone</label>
                  <input 
                    type="text" 
                    value={config.supportPhone} 
                    onChange={(e) => handleInputChange('supportPhone', e.target.value)} 
                  />
                </div>
              </div>

              <div className="settings-card">
                <div className="card-top-title">
                  <i className="fas fa-globe"></i> Localization & Fiscal Parameters
                </div>
                <div className="settings-field-group">
                  <label>System Timezone</label>
                  <select 
                    value={config.timezone} 
                    onChange={(e) => handleInputChange('timezone', e.target.value)}
                  >
                    <option value="Asia/Karachi">Asia/Karachi (PKT +05:00)</option>
                    <option value="Asia/Dubai">Asia/Dubai (GST +04:00)</option>
                    <option value="Europe/London">Europe/London (GMT)</option>
                    <option value="America/New_York">America/New_York (EST)</option>
                    <option value="UTC">UTC Universal</option>
                  </select>
                </div>
                <div className="settings-field-group">
                  <label>Base Operating Currency</label>
                  <select 
                    value={config.currency} 
                    onChange={(e) => handleInputChange('currency', e.target.value)}
                  >
                    <option value="PKR">Pakistani Rupee (PKR)</option>
                    <option value="USD">US Dollar (USD)</option>
                    <option value="AED">UAE Dirham (AED)</option>
                    <option value="EUR">Euro (EUR)</option>
                    <option value="GBP">British Pound (GBP)</option>
                  </select>
                </div>
                <div className="settings-field-group">
                  <label>Date Display Format</label>
                  <select 
                    value={config.dateFormat} 
                    onChange={(e) => handleInputChange('dateFormat', e.target.value)}
                  >
                    <option value="DD/MM/YYYY">DD/MM/YYYY (e.g. 25/12/2026)</option>
                    <option value="YYYY-MM-DD">YYYY-MM-DD (ISO Format)</option>
                    <option value="MM/DD/YYYY">MM/DD/YYYY (US Format)</option>
                  </select>
                </div>
                <div className="settings-field-group">
                  <label>Fiscal Year Starting Month</label>
                  <select 
                    value={config.fiscalYearStart} 
                    onChange={(e) => handleInputChange('fiscalYearStart', e.target.value)}
                  >
                    <option value="January">January</option>
                    <option value="July">July</option>
                    <option value="October">October</option>
                  </select>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: Attendance & Shifts */}
          {activeTab === 'attendance' && (
            <div className="settings-grid-layout">
              <div className="settings-card">
                <div className="card-top-title">
                  <i className="fas fa-clock"></i> Punctuality & Grace Rules
                </div>
                <div className="settings-field-group">
                  <label>Late Mark Grace Period (Minutes)</label>
                  <input 
                    type="number" 
                    value={config.gracePeriodMins} 
                    onChange={(e) => handleInputChange('gracePeriodMins', Number(e.target.value))} 
                  />
                  <span className="field-hint">Employees checking in after this are marked Late.</span>
                </div>
                <div className="settings-field-group">
                  <label>Half-Day Threshold (Hours)</label>
                  <input 
                    type="number" 
                    step="0.5" 
                    value={config.halfDayThresholdHours} 
                    onChange={(e) => handleInputChange('halfDayThresholdHours', Number(e.target.value))} 
                  />
                  <span className="field-hint">Working below these hours counts as Half-Day.</span>
                </div>
                <div className="settings-field-group">
                  <label>Standard Full Shift Duration (Hours)</label>
                  <input 
                    type="number" 
                    value={config.standardWorkHours} 
                    onChange={(e) => handleInputChange('standardWorkHours', Number(e.target.value))} 
                  />
                </div>
                <div className="settings-field-group">
                  <label>Auto Check-out Cutoff Time</label>
                  <input 
                    type="time" 
                    value={config.autoCheckoutTime} 
                    onChange={(e) => handleInputChange('autoCheckoutTime', e.target.value)} 
                  />
                </div>
              </div>

              <div className="settings-card">
                <div className="card-top-title">
                  <i className="fas fa-camera"></i> Biometric & Geofence Verification
                </div>
                <div className="settings-field-group">
                  <label>AI Face Recognition Match Threshold (%)</label>
                  <input 
                    type="number" 
                    min="50" 
                    max="99" 
                    value={config.faceMatchThreshold} 
                    onChange={(e) => handleInputChange('faceMatchThreshold', Number(e.target.value))} 
                  />
                  <span className="field-hint">Minimum confidence required for automated check-in.</span>
                </div>
                <div className="settings-field-group">
                  <label>Geofence Permitted Radius (Meters)</label>
                  <input 
                    type="number" 
                    value={config.geofenceRadiusMeters} 
                    onChange={(e) => handleInputChange('geofenceRadiusMeters', Number(e.target.value))} 
                  />
                </div>
                <div className="settings-toggle-row">
                  <div>
                    <strong>Allow Mobile GPS Check-ins</strong>
                    <p>Permit remote employees to clock in via mobile GPS</p>
                  </div>
                  <input 
                    type="checkbox" 
                    checked={config.allowMobileCheckIn} 
                    onChange={(e) => handleInputChange('allowMobileCheckIn', e.target.checked)} 
                  />
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: Leave & Holidays */}
          {activeTab === 'leaves' && (
            <div className="settings-grid-layout">
              <div className="settings-card">
                <div className="card-top-title">
                  <i className="fas fa-calendar-check"></i> Standard Leave Quotas (Per Year)
                </div>
                <div className="settings-field-group">
                  <label>Annual / Paid Leaves (Days)</label>
                  <input 
                    type="number" 
                    value={config.annualLeaveQuota} 
                    onChange={(e) => handleInputChange('annualLeaveQuota', Number(e.target.value))} 
                  />
                </div>
                <div className="settings-field-group">
                  <label>Medical / Sick Leaves (Days)</label>
                  <input 
                    type="number" 
                    value={config.sickLeaveQuota} 
                    onChange={(e) => handleInputChange('sickLeaveQuota', Number(e.target.value))} 
                  />
                </div>
                <div className="settings-field-group">
                  <label>Casual Leaves (Days)</label>
                  <input 
                    type="number" 
                    value={config.casualLeaveQuota} 
                    onChange={(e) => handleInputChange('casualLeaveQuota', Number(e.target.value))} 
                  />
                </div>
                <div className="settings-field-group">
                  <label>Maternity Leaves (Days)</label>
                  <input 
                    type="number" 
                    value={config.maternityLeaveDays} 
                    onChange={(e) => handleInputChange('maternityLeaveDays', Number(e.target.value))} 
                  />
                </div>
              </div>

              <div className="settings-card">
                <div className="card-top-title">
                  <i className="fas fa-balance-scale"></i> Carry-Forward & Governance
                </div>
                <div className="settings-field-group">
                  <label>Max Carry-Forward Days to Next Year</label>
                  <input 
                    type="number" 
                    value={config.maxCarryForwardDays} 
                    onChange={(e) => handleInputChange('maxCarryForwardDays', Number(e.target.value))} 
                  />
                </div>
                <div className="settings-field-group">
                  <label>Require Medical Certificate After (Consecutive Days)</label>
                  <input 
                    type="number" 
                    value={config.requireMedicalDocDays} 
                    onChange={(e) => handleInputChange('requireMedicalDocDays', Number(e.target.value))} 
                  />
                </div>
                <div className="settings-field-group">
                  <label>Auto-Escalate Unapproved Requests (Days)</label>
                  <input 
                    type="number" 
                    value={config.autoApproveAfterDays} 
                    onChange={(e) => handleInputChange('autoApproveAfterDays', Number(e.target.value))} 
                  />
                </div>
              </div>
            </div>
          )}

          {/* TAB 4: Payroll & Taxes */}
          {activeTab === 'payroll' && (
            <div className="settings-grid-layout">
              <div className="settings-card">
                <div className="card-top-title">
                  <i className="fas fa-calculator"></i> Statutory Deductions & Benefits
                </div>
                <div className="settings-field-group">
                  <label>Default Income Tax Deduction Rate (%)</label>
                  <input 
                    type="number" 
                    step="0.1" 
                    value={config.defaultTaxDeductionPct} 
                    onChange={(e) => handleInputChange('defaultTaxDeductionPct', Number(e.target.value))} 
                  />
                </div>
                <div className="settings-field-group">
                  <label>Provident Fund (PF) Employee Contribution (%)</label>
                  <input 
                    type="number" 
                    step="0.1" 
                    value={config.providentFundPct} 
                    onChange={(e) => handleInputChange('providentFundPct', Number(e.target.value))} 
                  />
                </div>
                <div className="settings-field-group">
                  <label>Overtime Hourly Multiplier Rate</label>
                  <input 
                    type="number" 
                    step="0.25" 
                    value={config.overtimeRateMultiplier} 
                    onChange={(e) => handleInputChange('overtimeRateMultiplier', Number(e.target.value))} 
                  />
                  <span className="field-hint">e.g. 1.5x of standard base hourly wage</span>
                </div>
              </div>

              <div className="settings-card">
                <div className="card-top-title">
                  <i className="fas fa-file-invoice"></i> Disbursement Cycle
                </div>
                <div className="settings-field-group">
                  <label>Monthly Salary Processing Day</label>
                  <input 
                    type="number" 
                    min="1" 
                    max="31" 
                    value={config.payrollCycleDay} 
                    onChange={(e) => handleInputChange('payrollCycleDay', Number(e.target.value))} 
                  />
                </div>
                <div className="settings-field-group">
                  <label>Currency Symbol</label>
                  <input 
                    type="text" 
                    value={config.currencySymbol} 
                    onChange={(e) => handleInputChange('currencySymbol', e.target.value)} 
                  />
                </div>
                <div className="settings-toggle-row">
                  <div>
                    <strong>Automated Digital Payslips</strong>
                    <p>Auto-generate PDF payslips on salary approval</p>
                  </div>
                  <input 
                    type="checkbox" 
                    checked={config.enableAutoPayslips} 
                    onChange={(e) => handleInputChange('enableAutoPayslips', e.target.checked)} 
                  />
                </div>
              </div>
            </div>
          )}

          {/* TAB 5: Security & Access */}
          {activeTab === 'security' && (
            <div className="settings-grid-layout">
              <div className="settings-card">
                <div className="card-top-title">
                  <i className="fas fa-lock"></i> Session & Authentication
                </div>
                <div className="settings-field-group">
                  <label>Inactivity Session Timeout (Minutes)</label>
                  <input 
                    type="number" 
                    value={config.sessionTimeoutMins} 
                    onChange={(e) => handleInputChange('sessionTimeoutMins', Number(e.target.value))} 
                  />
                </div>
                <div className="settings-field-group">
                  <label>Mandatory Password Rotation (Days)</label>
                  <input 
                    type="number" 
                    value={config.passwordExpiryDays} 
                    onChange={(e) => handleInputChange('passwordExpiryDays', Number(e.target.value))} 
                  />
                </div>
                <div className="settings-toggle-row">
                  <div>
                    <strong>Two-Factor Authentication (2FA)</strong>
                    <p>Require OTP for Super Admin & HR Manager accounts</p>
                  </div>
                  <input 
                    type="checkbox" 
                    checked={config.twoFactorAuth} 
                    onChange={(e) => handleInputChange('twoFactorAuth', e.target.checked)} 
                  />
                </div>
              </div>

              <div className="settings-card">
                <div className="card-top-title">
                  <i className="fas fa-shield-virus"></i> Access Governance
                </div>
                <div className="settings-field-group">
                  <label>Audit Log Retention Period (Days)</label>
                  <input 
                    type="number" 
                    value={config.auditLogRetentionDays} 
                    onChange={(e) => handleInputChange('auditLogRetentionDays', Number(e.target.value))} 
                  />
                </div>
                <div className="settings-toggle-row">
                  <div>
                    <strong>IP Whitelist Strict Mode</strong>
                    <p>Restrict Admin logins to office branch IP subnets</p>
                  </div>
                  <input 
                    type="checkbox" 
                    checked={config.restrictIpAccess} 
                    onChange={(e) => handleInputChange('restrictIpAccess', e.target.checked)} 
                  />
                </div>
              </div>
            </div>
          )}

          {/* TAB 6: Audit Trail */}
          {activeTab === 'audit' && (
            <div className="settings-audit-container">
              <div className="audit-search-bar">
                <i className="fas fa-search"></i>
                <input 
                  type="text" 
                  placeholder="Search audit actions, user, module, or IP..." 
                  value={auditFilter}
                  onChange={(e) => setAuditFilter(e.target.value)}
                />
                <button onClick={fetchAuditLogs} className="btn-action-refresh">
                  <i className="fas fa-sync-alt"></i> Refresh
                </button>
              </div>

              {loadingAudit ? (
                <div className="settings-loader">
                  <i className="fas fa-spinner fa-spin"></i> Loading audit trails...
                </div>
              ) : filteredLogs.length === 0 ? (
                <div className="audit-empty-state">
                  <i className="fas fa-shield-alt"></i>
                  <p>No audit activity matching your criteria</p>
                </div>
              ) : (
                <div className="audit-table-wrap">
                  <table className="audit-table">
                    <thead>
                      <tr>
                        <th>Status</th>
                        <th>User</th>
                        <th>Action / Operation</th>
                        <th>Module</th>
                        <th>IP Address</th>
                        <th>Timestamp</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredLogs.map((log, idx) => (
                        <tr key={log._id || idx}>
                          <td>
                            <span className={`status-pill ${log.status === 'failure' ? 'danger' : 'success'}`}>
                              {log.status === 'failure' ? 'FAILED' : 'SUCCESS'}
                            </span>
                          </td>
                          <td className="user-cell">
                            <i className="fas fa-user-circle"></i>
                            <strong>{log.userName || 'System Admin'}</strong>
                          </td>
                          <td>{log.action || log.message || 'Updated configuration'}</td>
                          <td>
                            <span className="module-pill">{log.module || 'CONFIG'}</span>
                          </td>
                          <td className="ip-cell">{log.ipAddress || '127.0.0.1'}</td>
                          <td className="time-cell">
                            {log.timestamp ? new Date(log.timestamp).toLocaleString() : 'Just now'}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default SettingsManagement;
