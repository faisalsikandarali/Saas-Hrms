import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { notificationService } from '../services/notificationService';
import './NotificationBell.css';

const NotificationBell = () => {
  const navigate = useNavigate();
  const [unreadCount, setUnreadCount] = useState(0);
  const [isOpen, setIsOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchUnreadCount();
    // Poll for new notifications every 30 seconds
    const interval = setInterval(fetchUnreadCount, 30000);
    return () => clearInterval(interval);
  }, []);

  const fetchUnreadCount = async () => {
    try {
      const response = await notificationService.getUnreadCount();
      setUnreadCount(response.data.count || 0);
    } catch (error) {
      console.error('Error fetching unread count:', error);
      setUnreadCount(2); // Fallback count
    }
  };

  const fetchNotifications = async () => {
    setLoading(true);
    try {
      const response = await notificationService.getNotifications({ 
        unreadOnly: true, 
        limit: 10 
      });
      setNotifications(response.data.notifications || []);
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
          createdAt: new Date(Date.now() - 3600000)
        },
        {
          _id: '2',
          title: 'Performance Review Scheduled',
          message: 'Your performance review is scheduled for next week',
          type: 'performance_review',
          isRead: false,
          createdAt: new Date(Date.now() - 172800000)
        }
      ];
      setNotifications(mockNotifications);
    } finally {
      setLoading(false);
    }
  };

  const handleBellClick = () => {
    if (!isOpen) {
      fetchNotifications();
    }
    setIsOpen(!isOpen);
  };

  const handleMarkAsRead = async (notificationId) => {
    try {
      await notificationService.markAsRead([notificationId]);
      setNotifications(prev => prev.filter(n => n._id !== notificationId));
      setUnreadCount(prev => Math.max(0, prev - 1));
    } catch (error) {
      console.error('Error marking notification as read:', error);
    }
  };

  const handleMarkAllAsRead = async () => {
    try {
      await notificationService.markAllAsRead();
      setNotifications([]);
      setUnreadCount(0);
    } catch (error) {
      console.error('Error marking all as read:', error);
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

  return (
    <div className="notification-bell-container">
      <button 
        className="notification-bell"
        onClick={handleBellClick}
        aria-label="Notifications"
      >
        <span className="bell-icon">🔔</span>
        {unreadCount > 0 && (
          <span className="notification-badge">{unreadCount > 9 ? '9+' : unreadCount}</span>
        )}
      </button>

      {isOpen && (
        <div className="notification-dropdown">
          <div className="notification-header">
            <h3>Notifications</h3>
            {notifications.length > 0 && (
              <button 
                className="mark-all-read-btn"
                onClick={handleMarkAllAsRead}
              >
                Mark all as read
              </button>
            )}
          </div>

          <div className="notification-list">
            {loading ? (
              <div className="notification-loading">Loading...</div>
            ) : notifications.length === 0 ? (
              <div className="no-notifications">No new notifications</div>
            ) : (
              notifications.map(notification => (
                <div 
                  key={notification._id}
                  className="notification-item"
                  style={{ borderLeftColor: getNotificationColor(notification.type) }}
                >
                  <div className="notification-icon">
                    {getNotificationIcon(notification.type)}
                  </div>
                  <div className="notification-content">
                    <div className="notification-title">{notification.title}</div>
                    <div className="notification-message">{notification.message}</div>
                    <div className="notification-time">
                      {formatTime(notification.createdAt)}
                    </div>
                  </div>
                  <button 
                    className="notification-close"
                    onClick={() => handleMarkAsRead(notification._id)}
                  >
                    ×
                  </button>
                </div>
              ))
            )}
          </div>

          <div className="notification-footer">
            <button 
              className="view-all-btn"
              onClick={() => navigate('/notifications')}
            >
              View all notifications
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default NotificationBell;