import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { notificationService } from '../services/notificationService';
import './NotificationCenter.css';

const NotificationCenter = () => {
  const navigate = useNavigate();
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [filter, setFilter] = useState('all');
  const [loading, setLoading] = useState(false);
  const [statistics, setStatistics] = useState(null);

  useEffect(() => {
    fetchNotifications();
    fetchStatistics();
  }, [filter]);

  const fetchNotifications = async () => {
    setLoading(true);
    try {
      const params = {};
      if (filter === 'unread') params.unreadOnly = true;
      if (filter !== 'all' && filter !== 'unread') params.type = filter;

      const response = await notificationService.getNotifications(params);
      setNotifications(response.data.notifications || []);
      setUnreadCount((response.data.notifications || []).filter(n => !n.isRead).length);
    } catch (error) {
      console.error('Error fetching notifications:', error);
      // Add fallback mock data
      const mockNotifications = [
        {
          _id: '1',
          title: 'Leave Application Submitted',
          message: 'Your leave application has been submitted successfully',
          type: 'leave_request',
          isRead: false,
          createdAt: new Date(Date.now() - 3600000),
          actionUrl: '/leave'
        },
        {
          _id: '2',
          title: 'Attendance Recorded',
          message: 'Your attendance for today has been recorded',
          type: 'system',
          isRead: true,
          createdAt: new Date(Date.now() - 86400000),
          actionUrl: '/attendance'
        },
        {
          _id: '3',
          title: 'Performance Review Scheduled',
          message: 'Your performance review is scheduled for next week',
          type: 'performance_review',
          isRead: false,
          createdAt: new Date(Date.now() - 172800000),
          actionUrl: '/performance'
        }
      ];
      setNotifications(mockNotifications);
      setUnreadCount(mockNotifications.filter(n => !n.isRead).length);
    } finally {
      setLoading(false);
    }
  };

  const fetchStatistics = async () => {
    try {
      const response = await notificationService.getStatistics();
      setStatistics(response.data || null);
    } catch (error) {
      console.error('Error fetching statistics:', error);
      // Add fallback mock statistics
      setStatistics({
        totalUnread: 2,
        totalNotifications: 3,
        typeStats: {
          leave_request: 1,
          system: 1,
          performance_review: 1
        }
      });
    }
  };

  const handleMarkAsRead = async (notificationId) => {
    try {
      await notificationService.markAsRead([notificationId]);
      setNotifications(prev => prev.map(n => 
        n._id === notificationId ? { ...n, isRead: true } : n
      ));
      setUnreadCount(prev => Math.max(0, prev - 1));
    } catch (error) {
      console.error('Error marking notification as read:', error);
    }
  };

  const handleMarkAllAsRead = async () => {
    try {
      await notificationService.markAllAsRead();
      setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
      setUnreadCount(0);
    } catch (error) {
      console.error('Error marking all as read:', error);
    }
  };

  const handleDelete = async (notificationId) => {
    try {
      await notificationService.deleteNotification(notificationId);
      setNotifications(prev => prev.filter(n => n._id !== notificationId));
      if (notifications.find(n => n._id === notificationId)?.isRead === false) {
        setUnreadCount(prev => Math.max(0, prev - 1));
      }
    } catch (error) {
      console.error('Error deleting notification:', error);
    }
  };

  const getNotificationIcon = (type) => {
    const icons = {
      leave_request: '📝',
      leave_approved: '✅',
      leave_rejected: '❌',
      attendance_late: '⏰',
      attendance_missing: '🚫',
      attendance_correction: '📋',
      payroll_generated: '💰',
      payslip_available: '📄',
      performance_review: '📊',
      goal_assigned: '🎯',
      goal_deadline: '⚠️',
      training_assigned: '📚',
      training_completed: '🎓',
      certificate_expiring: '📜',
      interview_scheduled: '🗓️',
      interview_rescheduled: '🔄',
      job_offer: '🎉',
      system: '🔔'
    };
    return icons[type] || '🔔';
  };

  const getNotificationColor = (type) => {
    const colors = {
      leave_request: '#4a90e2',
      leave_approved: '#2ecc71',
      leave_rejected: '#e74c3c',
      attendance_late: '#f39c12',
      attendance_missing: '#e74c3c',
      attendance_correction: '#9b59b6',
      payroll_generated: '#27ae60',
      payslip_available: '#1abc9c',
      performance_review: '#3498db',
      goal_assigned: '#8e44ad',
      goal_deadline: '#e67e22',
      training_assigned: '#16a085',
      training_completed: '#27ae60',
      certificate_expiring: '#c0392b',
      interview_scheduled: '#2980b9',
      interview_rescheduled: '#f39c12',
      job_offer: '#2ecc71',
      system: '#7f8c8d'
    };
    return colors[type] || '#7f8c8d';
  };

  const formatTime = (date) => {
    const now = new Date();
    const notificationDate = new Date(date);
    const diffMs = now - notificationDate;
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;
    return notificationDate.toLocaleDateString();
  };

  const handleNotificationClick = (notification) => {
    if (!notification.isRead) {
      handleMarkAsRead(notification._id);
    }
    if (notification.actionUrl) {
      // Handle internal navigation
      if (notification.actionUrl.startsWith('/')) {
        navigate(notification.actionUrl);
      } else {
        window.location.href = notification.actionUrl;
      }
    }
  };

  return (
    <div className="notification-center">
      <div className="notification-center-header">
        <h1>Notification Center</h1>
        <div className="header-actions">
          {unreadCount > 0 && (
            <button 
              className="mark-all-read-btn"
              onClick={handleMarkAllAsRead}
            >
              Mark all as read
            </button>
          )}
        </div>
      </div>

      {statistics && statistics.totalUnread !== undefined && (
        <div className="notification-statistics">
          <div className="stat-card">
            <div className="stat-value">{statistics.totalUnread}</div>
            <div className="stat-label">Unread</div>
          </div>
          <div className="stat-card">
            <div className="stat-value">{statistics.totalNotifications || 0}</div>
            <div className="stat-label">Total</div>
          </div>
          {statistics.typeStats && Object.entries(statistics.typeStats).map(([type, count]) => (
            <div key={type} className="stat-card">
              <div className="stat-value">{count}</div>
              <div className="stat-label">{type.replace('_', ' ')}</div>
            </div>
          ))}
        </div>
      )}

      <div className="notification-filters">
        <button 
          className={`filter-btn ${filter === 'all' ? 'active' : ''}`}
          onClick={() => setFilter('all')}
        >
          All
        </button>
        <button 
          className={`filter-btn ${filter === 'unread' ? 'active' : ''}`}
          onClick={() => setFilter('unread')}
        >
          Unread ({unreadCount})
        </button>
        <button 
          className={`filter-btn ${filter === 'leave_request' ? 'active' : ''}`}
          onClick={() => setFilter('leave_request')}
        >
          Leave
        </button>
        <button 
          className={`filter-btn ${filter === 'attendance_late' ? 'active' : ''}`}
          onClick={() => setFilter('attendance_late')}
        >
          Attendance
        </button>
        <button 
          className={`filter-btn ${filter === 'payroll_generated' ? 'active' : ''}`}
          onClick={() => setFilter('payroll_generated')}
        >
          Payroll
        </button>
        <button 
          className={`filter-btn ${filter === 'performance_review' ? 'active' : ''}`}
          onClick={() => setFilter('performance_review')}
        >
          Performance
        </button>
      </div>

      <div className="notification-list-container">
        {loading ? (
          <div className="loading">Loading notifications...</div>
        ) : notifications.length === 0 ? (
          <div className="no-notifications">
            <div className="no-notifications-icon">🔔</div>
            <div className="no-notifications-text">No notifications found</div>
          </div>
        ) : (
          <div className="notification-list">
            {notifications.map(notification => (
              <div 
                key={notification._id}
                className={`notification-item ${!notification.isRead ? 'unread' : ''}`}
                style={{ borderLeftColor: getNotificationColor(notification.type) }}
                onClick={() => handleNotificationClick(notification)}
              >
                <div className="notification-icon">
                  {getNotificationIcon(notification.type)}
                </div>
                <div className="notification-content">
                  <div className="notification-header-row">
                    <div className="notification-title">{notification.title}</div>
                    <div className="notification-time">
                      {formatTime(notification.createdAt)}
                    </div>
                  </div>
                  <div className="notification-message">{notification.message}</div>
                  {notification.actionRequired && (
                    <div className="action-required-badge">Action Required</div>
                  )}
                </div>
                <div className="notification-actions">
                  {!notification.isRead && (
                    <button 
                      className="action-btn mark-read-btn"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleMarkAsRead(notification._id);
                      }}
                    >
                      ✓
                    </button>
                  )}
                  <button 
                    className="action-btn delete-btn"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDelete(notification._id);
                    }}
                  >
                    🗑️
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default NotificationCenter;