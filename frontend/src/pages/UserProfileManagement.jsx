import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import { authService } from '../services/authService';
import { useToast } from '../components/Toast';
import ProfessionalLoader from '../components/ProfessionalLoader';
import {
  User,
  Mail,
  Phone,
  Building2,
  Briefcase,
  Calendar,
  Lock,
  Camera,
  CheckCircle,
  AlertCircle,
  Save,
  Key,
  ShieldCheck,
  MapPin,
  Clock,
  Sparkles,
  Award,
  Trash2,
  Eye,
  EyeOff
} from 'lucide-react';
import './UserProfileManagement.css';

const UserProfileManagement = () => {
  const { user, updateUser } = useAuth();
  const { success: showToastSuccess, error: showToastError } = useToast();
  const fileInputRef = useRef(null);

  const [activeTab, setActiveTab] = useState('personal'); // 'personal', 'employment', 'emergency', 'security'
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [changingPassword, setChangingPassword] = useState(false);
  const [error, setError] = useState(null);
  const [successMsg, setSuccessMsg] = useState(null);

  // Profile Form State
  const [profile, setProfile] = useState({
    name: '',
    email: '',
    phone: '',
    avatar: null,
    role: '',
    employeeId: '',
    department: '',
    designation: '',
    branch: '',
    joiningDate: '',
    employmentType: 'full_time',
    employmentStatus: 'active',
    address: {
      street: '',
      city: '',
      state: '',
      country: 'Pakistan',
      zipCode: ''
    },
    emergencyContact: {
      name: '',
      relationship: '',
      phone: '',
      email: ''
    },
    workSchedule: {
      shift: 'morning',
      workingHours: { start: '09:00', end: '18:00' }
    },
    skills: []
  });

  // Password Change State
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });
  const [showCurrentPass, setShowCurrentPass] = useState(false);
  const [showNewPass, setShowNewPass] = useState(false);
  const [showConfirmPass, setShowConfirmPass] = useState(false);

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await authService.getProfile();
      if (res.data?.success) {
        const d = res.data.data;
        const emp = d.employee;
        setProfile({
          name: d.name || user?.name || '',
          email: d.email || user?.email || '',
          phone: d.phone || '',
          avatar: d.avatar || null,
          role: d.role || user?.role || '',
          employeeId: d.employeeId || emp?.employeeId || 'N/A',
          department: d.department?.name || emp?.department?.name || 'General',
          designation: d.designation?.title || emp?.designation?.title || 'Team Member',
          branch: d.branch?.name || emp?.branch?.name || 'Main Office',
          joiningDate: d.joiningDate || emp?.joiningDate || '',
          employmentType: d.employmentType || emp?.employmentType || 'full_time',
          employmentStatus: d.employmentStatus || emp?.employmentStatus || 'active',
          address: {
            street: emp?.address?.street || d.address?.street || '',
            city: emp?.address?.city || d.address?.city || '',
            state: emp?.address?.state || d.address?.state || '',
            country: emp?.address?.country || d.address?.country || 'Pakistan',
            zipCode: emp?.address?.zipCode || d.address?.zipCode || ''
          },
          emergencyContact: {
            name: emp?.emergencyContact?.name || d.emergencyContact?.name || '',
            relationship: emp?.emergencyContact?.relationship || d.emergencyContact?.relationship || '',
            phone: emp?.emergencyContact?.phone || d.emergencyContact?.phone || '',
            email: emp?.emergencyContact?.email || d.emergencyContact?.email || ''
          },
          workSchedule: d.workSchedule || emp?.workSchedule || {
            shift: 'morning',
            workingHours: { start: '09:00', end: '18:00' }
          },
          skills: d.skills || emp?.skills || []
        });

        // Sync avatar with auth user context if updated
        if (d.avatar && d.avatar !== user?.avatar) {
          updateUser({ avatar: d.avatar });
        }
      }
    } catch (err) {
      console.error('Error fetching user profile:', err);
      setError(err.response?.data?.error || err.message || 'Failed to load profile data');
    } finally {
      setLoading(false);
    }
  };

  // Image Upload Handler
  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      showToastError('Please select a valid image file (JPEG, PNG, WEBP).');
      return;
    }

    if (file.size > 8 * 1024 * 1024) {
      showToastError('Image size must be less than 8MB.');
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      const base64Data = reader.result;
      setProfile(prev => ({ ...prev, avatar: base64Data }));
      showToastSuccess('Photo loaded! Click "Save Changes" to apply.');
    };
    reader.readAsDataURL(file);
  };

  const handleRemoveAvatar = () => {
    setProfile(prev => ({ ...prev, avatar: null }));
  };

  // Save Profile Handler
  const handleSaveProfile = async (e) => {
    e.preventDefault();
    try {
      setSaving(true);
      setError(null);
      setSuccessMsg(null);

      const payload = {
        name: profile.name,
        phone: profile.phone,
        avatar: profile.avatar,
        address: profile.address,
        emergencyContact: profile.emergencyContact,
        skills: profile.skills
      };

      const res = await authService.updateProfile(payload);
      if (res.data?.success) {
        setSuccessMsg('Profile updated successfully!');
        showToastSuccess('Profile saved successfully!');
        
        // Update user state globally
        updateUser({
          name: profile.name,
          phone: profile.phone,
          avatar: profile.avatar
        });

        setTimeout(() => setSuccessMsg(null), 4000);
      }
    } catch (err) {
      const msg = err.response?.data?.error || err.message || 'Failed to update profile';
      setError(msg);
      showToastError(msg);
    } finally {
      setSaving(false);
    }
  };

  // Change Password Handler
  const handleChangePassword = async (e) => {
    e.preventDefault();
    if (!passwordForm.currentPassword || !passwordForm.newPassword) {
      showToastError('Please fill in current and new password.');
      return;
    }

    if (passwordForm.newPassword.length < 6) {
      showToastError('New password must be at least 6 characters.');
      return;
    }

    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      showToastError('New password and confirm password do not match.');
      return;
    }

    try {
      setChangingPassword(true);
      setError(null);

      const res = await authService.changePassword({
        currentPassword: passwordForm.currentPassword,
        newPassword: passwordForm.newPassword
      });

      if (res.data?.success) {
        showToastSuccess('Password changed successfully!');
        setPasswordForm({
          currentPassword: '',
          newPassword: '',
          confirmPassword: ''
        });
        setSuccessMsg('Your security password has been updated successfully!');
        setTimeout(() => setSuccessMsg(null), 4000);
      }
    } catch (err) {
      const msg = err.response?.data?.error || err.message || 'Failed to change password';
      setError(msg);
      showToastError(msg);
    } finally {
      setChangingPassword(false);
    }
  };

  if (loading) {
    return (
      <div className="profile-loader-box">
        <ProfessionalLoader />
        <span>Loading Profile & Biometrics...</span>
      </div>
    );
  }

  const roleLabelMap = {
    super_admin: 'SaaS Platform Super Admin',
    company_admin: 'Company Super Admin',
    hr_manager: 'HR Manager & People Ops',
    employee: 'Staff Employee',
    sales_agent: 'SaaS Sales Specialist'
  };

  const initials = profile.name
    ? profile.name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase()
    : 'EM';

  return (
    <div className="profile-management-page">
      
      {/* ===================================================================
          1. PROFILE HEADER CARD (AVATAR & QUICK STATS)
          =================================================================== */}
      <div className="profile-hero-card">
        <div className="profile-hero-left">
          {/* Avatar Upload Container */}
          <div className="profile-avatar-container">
            <div className="profile-avatar-box">
              {profile.avatar ? (
                <img src={profile.avatar} alt={profile.name} className="profile-avatar-img" />
              ) : (
                <div className="profile-avatar-fallback">{initials}</div>
              )}
            </div>

            <button 
              type="button"
              className="avatar-upload-trigger-btn"
              onClick={() => fileInputRef.current?.click()}
              title="Upload new profile photo"
            >
              <Camera size={15} />
            </button>

            <input 
              type="file" 
              ref={fileInputRef} 
              style={{ display: 'none' }} 
              accept="image/*"
              onChange={handleImageUpload}
            />
          </div>

          {/* User Headline Info */}
          <div className="profile-headline-info">
            <div className="profile-title-row">
              <h2>{profile.name || 'Employee Profile'}</h2>
              <span className={`role-pill ${profile.role}`}>
                {roleLabelMap[profile.role] || profile.role.toUpperCase()}
              </span>
              {profile.avatar && (
                <button 
                  type="button" 
                  className="remove-avatar-btn" 
                  onClick={handleRemoveAvatar}
                  title="Remove uploaded avatar"
                >
                  <Trash2 size={13} />
                </button>
              )}
            </div>

            <p className="profile-sub-title">
              <span><Building2 size={13} /> {profile.department}</span>
              <span>•</span>
              <span><Briefcase size={13} /> {profile.designation}</span>
              <span>•</span>
              <span><MapPin size={13} /> {profile.branch}</span>
            </p>

            <div className="profile-quick-contact-row">
              <span className="contact-tag"><Mail size={12} /> {profile.email}</span>
              <span className="contact-tag"><Phone size={12} /> {profile.phone || 'No phone set'}</span>
              <span className="contact-tag id-tag"><Key size={12} /> ID: {profile.employeeId}</span>
            </div>
          </div>
        </div>

        {/* Save Changes Header Button */}
        <div className="profile-hero-right">
          <button 
            type="button"
            className="btn-save-profile-header"
            onClick={handleSaveProfile}
            disabled={saving}
          >
            <Save size={15} />
            <span>{saving ? 'Saving...' : 'Save Profile'}</span>
          </button>
        </div>
      </div>

      {/* Global Alerts */}
      {successMsg && (
        <div className="profile-alert success">
          <CheckCircle size={18} />
          <span>{successMsg}</span>
          <button className="close-alert-btn" onClick={() => setSuccessMsg(null)}>×</button>
        </div>
      )}
      {error && (
        <div className="profile-alert error">
          <AlertCircle size={18} />
          <span>{error}</span>
          <button className="close-alert-btn" onClick={() => setError(null)}>×</button>
        </div>
      )}

      {/* ===================================================================
          2. PROFILE NAVIGATION TABS
          =================================================================== */}
      <div className="profile-tabs-bar">
        <button 
          className={`profile-tab-btn ${activeTab === 'personal' ? 'active' : ''}`}
          onClick={() => setActiveTab('personal')}
        >
          <User size={15} />
          <span>Personal & Contact Info</span>
        </button>

        <button 
          className={`profile-tab-btn ${activeTab === 'employment' ? 'active' : ''}`}
          onClick={() => setActiveTab('employment')}
        >
          <Building2 size={15} />
          <span>Employment & Organization</span>
        </button>

        <button 
          className={`profile-tab-btn ${activeTab === 'emergency' ? 'active' : ''}`}
          onClick={() => setActiveTab('emergency')}
        >
          <Phone size={15} />
          <span>Emergency Contacts & Skills</span>
        </button>

        <button 
          className={`profile-tab-btn ${activeTab === 'security' ? 'active' : ''}`}
          onClick={() => setActiveTab('security')}
        >
          <Lock size={15} />
          <span>Security & Change Password</span>
        </button>
      </div>

      {/* ===================================================================
          3. TAB CONTENT
          =================================================================== */}

      {/* TAB 1: PERSONAL & CONTACT */}
      {activeTab === 'personal' && (
        <form onSubmit={handleSaveProfile} className="profile-section-card">
          <div className="section-card-header">
            <div>
              <h3>Personal & Contact Information</h3>
              <p>Update your personal phone number, display name, and residential address.</p>
            </div>
            <button type="submit" className="btn-save-primary" disabled={saving}>
              <Save size={14} />
              <span>{saving ? 'Saving Changes...' : 'Save Changes'}</span>
            </button>
          </div>

          <div className="profile-form-grid">
            <div className="form-field">
              <label>Full Name *</label>
              <input 
                type="text" 
                required
                value={profile.name}
                onChange={(e) => setProfile({ ...profile, name: e.target.value })}
                placeholder="Your full legal name"
              />
            </div>

            <div className="form-field">
              <label>Work Email Address (Locked)</label>
              <input 
                type="email" 
                disabled
                value={profile.email}
                className="input-disabled"
                title="Work email address can only be changed by Company Super Admin."
              />
              <span className="field-hint">Managed by organization administrator</span>
            </div>

            <div className="form-field">
              <label>Personal Mobile / Phone Number *</label>
              <input 
                type="text" 
                value={profile.phone}
                onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
                placeholder="+92-300-1234567"
              />
            </div>

            <div className="form-field">
              <label>Street Address</label>
              <input 
                type="text" 
                value={profile.address.street}
                onChange={(e) => setProfile({ 
                  ...profile, 
                  address: { ...profile.address, street: e.target.value } 
                })}
                placeholder="House / Street / Apartment No."
              />
            </div>

            <div className="form-field">
              <label>City</label>
              <input 
                type="text" 
                value={profile.address.city}
                onChange={(e) => setProfile({ 
                  ...profile, 
                  address: { ...profile.address, city: e.target.value } 
                })}
                placeholder="e.g. Lahore / Karachi / Islamabad"
              />
            </div>

            <div className="form-field">
              <label>Province / State</label>
              <input 
                type="text" 
                value={profile.address.state}
                onChange={(e) => setProfile({ 
                  ...profile, 
                  address: { ...profile.address, state: e.target.value } 
                })}
                placeholder="e.g. Punjab / Sindh"
              />
            </div>

            <div className="form-field">
              <label>Country</label>
              <input 
                type="text" 
                value={profile.address.country}
                onChange={(e) => setProfile({ 
                  ...profile, 
                  address: { ...profile.address, country: e.target.value } 
                })}
                placeholder="Pakistan"
              />
            </div>

            <div className="form-field">
              <label>Postal / Zip Code</label>
              <input 
                type="text" 
                value={profile.address.zipCode}
                onChange={(e) => setProfile({ 
                  ...profile, 
                  address: { ...profile.address, zipCode: e.target.value } 
                })}
                placeholder="54000"
              />
            </div>
          </div>
        </form>
      )}

      {/* TAB 2: EMPLOYMENT & ORGANIZATION */}
      {activeTab === 'employment' && (
        <div className="profile-section-card">
          <div className="section-card-header">
            <div>
              <h3>Employment & Organizational Profile</h3>
              <p>Your official employment parameters as recorded in the company roster.</p>
            </div>
          </div>

          <div className="profile-form-grid">
            <div className="info-read-box">
              <label>Official Employee ID</label>
              <span>{profile.employeeId || 'EMP-001'}</span>
            </div>

            <div className="info-read-box">
              <label>Assigned Department</label>
              <span>{profile.department}</span>
            </div>

            <div className="info-read-box">
              <label>Designation / Job Title</label>
              <span>{profile.designation}</span>
            </div>

            <div className="info-read-box">
              <label>Assigned Branch Office</label>
              <span>{profile.branch}</span>
            </div>

            <div className="info-read-box">
              <label>Employment Type</label>
              <span style={{ textTransform: 'capitalize' }}>
                {profile.employmentType.replace('_', ' ')}
              </span>
            </div>

            <div className="info-read-box">
              <label>Employment Status</label>
              <span className={`status-tag ${profile.employmentStatus}`}>
                {profile.employmentStatus.toUpperCase()}
              </span>
            </div>

            <div className="info-read-box">
              <label>Date of Joining</label>
              <span>{profile.joiningDate ? new Date(profile.joiningDate).toLocaleDateString() : 'N/A'}</span>
            </div>

            <div className="info-read-box">
              <label>Work Shift Schedule</label>
              <span style={{ textTransform: 'capitalize' }}>
                {profile.workSchedule.shift} Shift ({profile.workSchedule.workingHours?.start || '09:00'} - {profile.workSchedule.workingHours?.end || '18:00'})
              </span>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: EMERGENCY CONTACTS & SKILLS */}
      {activeTab === 'emergency' && (
        <form onSubmit={handleSaveProfile} className="profile-section-card">
          <div className="section-card-header">
            <div>
              <h3>Emergency Contact & Professional Skills</h3>
              <p>Primary contact in case of emergency and personal skill set tags.</p>
            </div>
            <button type="submit" className="btn-save-primary" disabled={saving}>
              <Save size={14} />
              <span>{saving ? 'Saving Changes...' : 'Save Changes'}</span>
            </button>
          </div>

          <div className="profile-form-grid">
            <div className="form-field">
              <label>Emergency Contact Person</label>
              <input 
                type="text" 
                value={profile.emergencyContact.name}
                onChange={(e) => setProfile({ 
                  ...profile, 
                  emergencyContact: { ...profile.emergencyContact, name: e.target.value } 
                })}
                placeholder="e.g. Asad Ali (Brother / Spouse)"
              />
            </div>

            <div className="form-field">
              <label>Relationship</label>
              <input 
                type="text" 
                value={profile.emergencyContact.relationship}
                onChange={(e) => setProfile({ 
                  ...profile, 
                  emergencyContact: { ...profile.emergencyContact, relationship: e.target.value } 
                })}
                placeholder="Brother, Spouse, Parent"
              />
            </div>

            <div className="form-field">
              <label>Emergency Phone Number</label>
              <input 
                type="text" 
                value={profile.emergencyContact.phone}
                onChange={(e) => setProfile({ 
                  ...profile, 
                  emergencyContact: { ...profile.emergencyContact, phone: e.target.value } 
                })}
                placeholder="+92-321-9876543"
              />
            </div>

            <div className="form-field">
              <label>Emergency Contact Email</label>
              <input 
                type="email" 
                value={profile.emergencyContact.email || ''}
                onChange={(e) => setProfile({ 
                  ...profile, 
                  emergencyContact: { ...profile.emergencyContact, email: e.target.value } 
                })}
                placeholder="contact@family.com"
              />
            </div>
          </div>
        </form>
      )}

      {/* TAB 4: SECURITY & CHANGE PASSWORD */}
      {activeTab === 'security' && (
        <form onSubmit={handleChangePassword} className="profile-section-card">
          <div className="section-card-header">
            <div>
              <h3>Account Security & Change Password</h3>
              <p>Update your authentication password for portal access.</p>
            </div>
            <button type="submit" className="btn-save-primary" disabled={changingPassword}>
              <Key size={14} />
              <span>{changingPassword ? 'Updating Password...' : 'Update Password'}</span>
            </button>
          </div>

          <div className="password-form-stack">
            <div className="form-field password-input-wrap">
              <label>Current Password *</label>
              <div className="input-with-eye">
                <input 
                  type={showCurrentPass ? 'text' : 'password'} 
                  required
                  value={passwordForm.currentPassword}
                  onChange={(e) => setPasswordForm({ ...passwordForm, currentPassword: e.target.value })}
                  placeholder="Enter your current password"
                />
                <button 
                  type="button" 
                  className="eye-toggle-btn" 
                  onClick={() => setShowCurrentPass(!showCurrentPass)}
                >
                  {showCurrentPass ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <div className="form-field password-input-wrap">
              <label>New Password (Minimum 6 Characters) *</label>
              <div className="input-with-eye">
                <input 
                  type={showNewPass ? 'text' : 'password'} 
                  required
                  value={passwordForm.newPassword}
                  onChange={(e) => setPasswordForm({ ...passwordForm, newPassword: e.target.value })}
                  placeholder="Enter your new secure password"
                />
                <button 
                  type="button" 
                  className="eye-toggle-btn" 
                  onClick={() => setShowNewPass(!showNewPass)}
                >
                  {showNewPass ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <div className="form-field password-input-wrap">
              <label>Confirm New Password *</label>
              <div className="input-with-eye">
                <input 
                  type={showConfirmPass ? 'text' : 'password'} 
                  required
                  value={passwordForm.confirmPassword}
                  onChange={(e) => setPasswordForm({ ...passwordForm, confirmPassword: e.target.value })}
                  placeholder="Re-type your new password"
                />
                <button 
                  type="button" 
                  className="eye-toggle-btn" 
                  onClick={() => setShowConfirmPass(!showConfirmPass)}
                >
                  {showConfirmPass ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>
          </div>
        </form>
      )}

    </div>
  );
};

export default UserProfileManagement;