const express = require('express');
const router = express.Router();
const { authenticate, authorize } = require('../middleware/authMiddleware');
const {
  getUserNotifications,
  getUnreadCount,
  markAsRead,
  markAllAsRead,
  deleteNotification,
  createCustomNotification,
  getNotificationStatistics,
  cleanupExpiredNotifications
} = require('../controllers/notificationController');

// ============ User Notification Routes ============
router.get('/', authenticate, getUserNotifications);
router.get('/unread-count', authenticate, getUnreadCount);
router.get('/statistics', authenticate, getNotificationStatistics);

// ============ Notification Actions ============
router.patch('/mark-read', authenticate, markAsRead);
router.patch('/mark-all-read', authenticate, markAllAsRead);
router.delete('/:id', authenticate, deleteNotification);

// ============ Admin Routes ============
router.post('/custom', authenticate, authorize('super_admin', 'hr_manager'), createCustomNotification);
router.delete('/cleanup/expired', authenticate, authorize('super_admin'), cleanupExpiredNotifications);

module.exports = router;