const NotificationService = require('../services/notificationService');

const getUserNotifications = async (req, res) => {
  try {
    const userId = req.user.userId;
    const { unreadOnly, type, limit = 20, skip = 0 } = req.query;

    const notifications = await NotificationService.getUserNotifications(userId, {
      unreadOnly: unreadOnly === 'true',
      type,
      limit: parseInt(limit) || 20,
      skip: parseInt(skip) || 0
    });

    res.status(200).json({ success: true, data: { notifications } });
  } catch (error) {
    console.error('❌ Get Notifications Error:', error.message);
    res.status(500).json({ success: false, error: 'Failed to get notifications', details: error.message });
  }
};

const getUnreadCount = async (req, res) => {
  try {
    const count = await NotificationService.getUnreadCount(req.user.userId);
    res.status(200).json({ success: true, data: { count } });
  } catch (error) {
    console.error('❌ Get Unread Count Error:', error.message);
    res.status(500).json({ success: false, error: 'Failed to get unread count', details: error.message });
  }
};

const markAsRead = async (req, res) => {
  try {
    await NotificationService.markAsRead(req.user.userId, req.body.notificationIds);
    res.status(200).json({ success: true, message: 'Notifications marked as read' });
  } catch (error) {
    console.error('❌ Mark as Read Error:', error.message);
    res.status(500).json({ success: false, error: 'Failed to mark notifications as read', details: error.message });
  }
};

const markAllAsRead = async (req, res) => {
  try {
    await NotificationService.markAsRead(req.user.userId);
    res.status(200).json({ success: true, message: 'All notifications marked as read' });
  } catch (error) {
    console.error('❌ Mark All as Read Error:', error.message);
    res.status(500).json({ success: false, error: 'Failed to mark all notifications as read', details: error.message });
  }
};

const deleteNotification = async (req, res) => {
  try {
    await NotificationService.deleteNotification(req.params.id, req.user.userId);
    res.status(200).json({ success: true, message: 'Notification deleted successfully' });
  } catch (error) {
    console.error('❌ Delete Notification Error:', error.message);
    res.status(500).json({ success: false, error: 'Failed to delete notification', details: error.message });
  }
};

const createCustomNotification = async (req, res) => {
  try {
    const { recipients, title, message, type, priority, actionUrl, expiresAt } = req.body;
    const notifications = await NotificationService.sendBulkNotifications(recipients, {
      title,
      message,
      type: type || 'system',
      module: 'system',
      priority: priority || 'medium',
      actionUrl,
      expiresAt,
      createdById: req.user.userId,
      metadata: { custom: true }
    });

    res.status(201).json({
      success: true,
      message: 'Custom notifications sent successfully',
      data: { notifications }
    });
  } catch (error) {
    console.error('❌ Create Custom Notification Error:', error.message);
    res.status(500).json({ success: false, error: 'Failed to create custom notification', details: error.message });
  }
};

const getNotificationStatistics = async (req, res) => {
  try {
    const userId = req.user.userId;
    const totalUnread = await NotificationService.getUnreadCount(userId);
    const allNotifications = await NotificationService.getUserNotifications(userId, { limit: 100 });

    const typeStats = {};
    const moduleStats = {};
    allNotifications.forEach(n => {
      typeStats[n.type] = (typeStats[n.type] || 0) + 1;
      moduleStats[n.module] = (moduleStats[n.module] || 0) + 1;
    });

    res.status(200).json({
      success: true,
      data: { totalUnread, typeStats, moduleStats, totalNotifications: allNotifications.length }
    });
  } catch (error) {
    console.error('❌ Get Notification Statistics Error:', error.message);
    res.status(500).json({ success: false, error: 'Failed to get notification statistics', details: error.message });
  }
};

const cleanupExpiredNotifications = async (req, res) => {
  try {
    const result = await NotificationService.cleanupExpiredNotifications();
    res.status(200).json({
      success: true,
      message: 'Expired notifications cleaned up',
      data: { deletedCount: result.count || 0 }
    });
  } catch (error) {
    console.error('❌ Cleanup Expired Notifications Error:', error.message);
    res.status(500).json({ success: false, error: 'Failed to cleanup expired notifications', details: error.message });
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
