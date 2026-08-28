const NotificationService = require('../services/notificationService');

// Get User Notifications
const getUserNotifications = async (req, res) => {
  try {
    const userId = req.user.userId;
    const { unreadOnly, type, limit = 20, skip = 0 } = req.query;

    const notifications = await NotificationService.getUserNotifications(userId, {
      unreadOnly: unreadOnly === 'true',
      type,
      limit: parseInt(limit),
      skip: parseInt(skip)
    });

    res.status(200).json({
      success: true,
      data: { notifications }
    });
  } catch (error) {
    console.error('❌ Get Notifications Error:', error.message);
    res.status(500).json({
      success: false,
      error: 'Failed to get notifications',
      details: error.message
    });
  }
};

// Get Unread Count
const getUnreadCount = async (req, res) => {
  try {
    const userId = req.user.userId;
    const count = await NotificationService.getUnreadCount(userId);

    res.status(200).json({
      success: true,
      data: { count }
    });
  } catch (error) {
    console.error('❌ Get Unread Count Error:', error.message);
    res.status(500).json({
      success: false,
      error: 'Failed to get unread count',
      details: error.message
    });
  }
};

// Mark as Read
const markAsRead = async (req, res) => {
  try {
    const userId = req.user.userId;
    const { notificationIds } = req.body;

    await NotificationService.markAsRead(userId, notificationIds);

    res.status(200).json({
      success: true,
      message: 'Notifications marked as read'
    });
  } catch (error) {
    console.error('❌ Mark as Read Error:', error.message);
    res.status(500).json({
      success: false,
      error: 'Failed to mark notifications as read',
      details: error.message
    });
  }
};

// Mark All as Read
const markAllAsRead = async (req, res) => {
  try {
    const userId = req.user.userId;
    await NotificationService.markAsRead(userId);

    res.status(200).json({
      success: true,
      message: 'All notifications marked as read'
    });
  } catch (error) {
    console.error('❌ Mark All as Read Error:', error.message);
    res.status(500).json({
      success: false,
      error: 'Failed to mark all notifications as read',
      details: error.message
    });
  }
};

// Delete Notification
const deleteNotification = async (req, res) => {
  try {
    const userId = req.user.userId;
    const notificationId = req.params.id;

    await NotificationService.deleteNotification(notificationId, userId);

    res.status(200).json({
      success: true,
      message: 'Notification deleted successfully'
    });
  } catch (error) {
    console.error('❌ Delete Notification Error:', error.message);
    res.status(500).json({
      success: false,
      error: 'Failed to delete notification',
      details: error.message
    });
  }
};

// Create Custom Notification (Admin only)
const createCustomNotification = async (req, res) => {
  try {
    const { recipients, title, message, type, priority, actionUrl, expiresAt } = req.body;

    const notificationData = {
      title,
      message,
      type: type || 'system',
      module: 'system',
      priority: priority || 'medium',
      actionUrl,
      expiresAt,
      createdBy: req.user.userId,
      metadata: { custom: true }
    };

    const notifications = await NotificationService.sendBulkNotifications(recipients, notificationData);

    res.status(201).json({
      success: true,
      message: 'Custom notifications sent successfully',
      data: { notifications }
    });
  } catch (error) {
    console.error('❌ Create Custom Notification Error:', error.message);
    res.status(500).json({
      success: false,
      error: 'Failed to create custom notification',
      details: error.message
    });
  }
};

// Get Notification Statistics
const getNotificationStatistics = async (req, res) => {
  try {
    const userId = req.user.userId;
    
    const totalUnread = await NotificationService.getUnreadCount(userId);
    const allNotifications = await NotificationService.getUserNotifications(userId, { limit: 100 });
    
    // Group by type
    const typeStats = {};
    allNotifications.forEach(notification => {
      typeStats[notification.type] = (typeStats[notification.type] || 0) + 1;
    });

    // Group by module
    const moduleStats = {};
    allNotifications.forEach(notification => {
      moduleStats[notification.module] = (moduleStats[notification.module] || 0) + 1;
    });

    res.status(200).json({
      success: true,
      data: {
        totalUnread,
        typeStats,
        moduleStats,
        totalNotifications: allNotifications.length
      }
    });
  } catch (error) {
    console.error('❌ Get Notification Statistics Error:', error.message);
    res.status(500).json({
      success: false,
      error: 'Failed to get notification statistics',
      details: error.message
    });
  }
};

// Cleanup Expired Notifications (Admin only)
const cleanupExpiredNotifications = async (req, res) => {
  try {
    const result = await NotificationService.cleanupExpiredNotifications();

    res.status(200).json({
      success: true,
      message: 'Expired notifications cleaned up',
      data: { deletedCount: result.deletedCount }
    });
  } catch (error) {
    console.error('❌ Cleanup Expired Notifications Error:', error.message);
    res.status(500).json({
      success: false,
      error: 'Failed to cleanup expired notifications',
      details: error.message
    });
  }
};

module.exports = {
  getUserNotifications,
  getUnreadCount,
  markAsRead,
  markAllAsRead,
  deleteNotification,
  createCustomNotification,
  getNotificationStatistics,
  cleanupExpiredNotifications
};