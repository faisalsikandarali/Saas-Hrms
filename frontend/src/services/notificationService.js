import { nodeApi } from './api'

export const notificationService = {
  // Get user notifications
  getNotifications: (params) => nodeApi.get('/api/notifications', { params }),
  
  // Get unread count
  getUnreadCount: () => nodeApi.get('/api/notifications/unread-count'),
  
  // Get notification statistics
  getStatistics: () => nodeApi.get('/api/notifications/statistics'),
  
  // Mark notifications as read
  markAsRead: (notificationIds) => nodeApi.patch('/api/notifications/mark-read', { notificationIds }),
  
  // Mark all notifications as read
  markAllAsRead: () => nodeApi.patch('/api/notifications/mark-all-read'),
  
  // Delete notification
  deleteNotification: (id) => nodeApi.delete(`/api/notifications/${id}`),
  
  // Create custom notification (admin only)
  createCustomNotification: (data) => nodeApi.post('/api/notifications/custom', data),
  
  // Cleanup expired notifications (admin only)
  cleanupExpired: () => nodeApi.delete('/api/notifications/cleanup/expired')
}