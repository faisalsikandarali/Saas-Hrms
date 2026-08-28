const Notification = require('../models/Notification');
const User = require('../models/User');

class NotificationService {
  /**
   * Create a notification
   */
  static async createNotification(data) {
    try {
      const notification = new Notification(data);
      await notification.save();
      return notification;
    } catch (error) {
      console.error('❌ Notification creation error:', error.message);
      throw error;
    }
  }

  /**
   * Send notification to multiple recipients
   */
  static async sendBulkNotifications(recipients, notificationData) {
    try {
      const notifications = recipients.map(recipient => ({
        ...notificationData,
        recipient
      }));
      
      await Notification.insertMany(notifications);
      return notifications;
    } catch (error) {
      console.error('❌ Bulk notification error:', error.message);
      throw error;
    }
  }

  /**
   * Leave Request Notifications
   */
  static async notifyLeaveRequest(leaveId, employeeId, managerIds) {
    const employee = await User.findById(employeeId);
    
    const notificationData = {
      title: 'New Leave Request',
      message: `${employee.name} has submitted a leave request`,
      type: 'leave_request',
      module: 'leave',
      referenceId: leaveId,
      priority: 'medium',
      actionRequired: true,
      actionUrl: `/leave/requests/${leaveId}`,
      metadata: { employeeId, employeeName: employee.name }
    };

    await this.sendBulkNotifications(managerIds, notificationData);
  }

  static async notifyLeaveApproved(leaveId, employeeId) {
    await this.createNotification({
      recipient: employeeId,
      title: 'Leave Request Approved',
      message: 'Your leave request has been approved',
      type: 'leave_approved',
      module: 'leave',
      referenceId: leaveId,
      priority: 'high',
      actionUrl: `/leave/requests/${leaveId}`,
      metadata: { leaveId }
    });
  }

  static async notifyLeaveRejected(leaveId, employeeId, reason) {
    await this.createNotification({
      recipient: employeeId,
      title: 'Leave Request Rejected',
      message: `Your leave request has been rejected. Reason: ${reason}`,
      type: 'leave_rejected',
      module: 'leave',
      referenceId: leaveId,
      priority: 'high',
      actionUrl: `/leave/requests/${leaveId}`,
      metadata: { leaveId, reason }
    });
  }

  /**
   * Attendance Notifications
   */
  static async notifyCheckIn(attendanceId, employeeId, managerIds) {
    const employee = await User.findById(employeeId);
    
    const notificationData = {
      title: 'Employee Checked In',
      message: `${employee.name} has checked in`,
      type: 'attendance_checkin',
      module: 'attendance',
      referenceId: attendanceId,
      priority: 'low',
      actionUrl: `/attendance/${attendanceId}`,
      metadata: { employeeId, employeeName: employee.name }
    };

    await this.sendBulkNotifications(managerIds, notificationData);
  }

  static async notifyCheckOut(attendanceId, employeeId, managerIds) {
    const employee = await User.findById(employeeId);
    
    const notificationData = {
      title: 'Employee Checked Out',
      message: `${employee.name} has checked out`,
      type: 'attendance_checkout',
      module: 'attendance',
      referenceId: attendanceId,
      priority: 'low',
      actionUrl: `/attendance/${attendanceId}`,
      metadata: { employeeId, employeeName: employee.name }
    };

    await this.sendBulkNotifications(managerIds, notificationData);
  }

  static async notifyLateAttendance(attendanceId, employeeId, managerIds) {
    const employee = await User.findById(employeeId);
    
    const notificationData = {
      title: 'Late Attendance Alert',
      message: `${employee.name} was late today`,
      type: 'attendance_late',
      module: 'attendance',
      referenceId: attendanceId,
      priority: 'medium',
      actionUrl: `/attendance/${attendanceId}`,
      metadata: { employeeId, employeeName: employee.name }
    };

    await this.sendBulkNotifications(managerIds, notificationData);
  }

  static async notifyMissingAttendance(employeeId, managerIds, date) {
    const employee = await User.findById(employeeId);
    
    const notificationData = {
      title: 'Missing Attendance',
      message: `${employee.name} did not check in on ${date}`,
      type: 'attendance_missing',
      module: 'attendance',
      priority: 'high',
      actionRequired: true,
      actionUrl: `/attendance?date=${date}`,
      metadata: { employeeId, employeeName: employee.name, date }
    };

    await this.sendBulkNotifications(managerIds, notificationData);
  }

  static async notifyAttendanceCorrection(correctionId, managerIds) {
    const notificationData = {
      title: 'Attendance Correction Request',
      message: 'An employee has requested attendance correction',
      type: 'attendance_correction',
      module: 'attendance',
      referenceId: correctionId,
      priority: 'medium',
      actionRequired: true,
      actionUrl: `/attendance/corrections/${correctionId}`,
      metadata: { correctionId }
    };

    await this.sendBulkNotifications(managerIds, notificationData);
  }

  /**
   * Payroll Notifications
   */
  static async notifyPayrollGenerated(payrollId, employeeIds) {
    const notificationData = {
      title: 'Payroll Generated',
      message: 'New payroll has been generated',
      type: 'payroll_generated',
      module: 'payroll',
      referenceId: payrollId,
      priority: 'high',
      actionUrl: `/payroll/${payrollId}`,
      metadata: { payrollId }
    };

    await this.sendBulkNotifications(employeeIds, notificationData);
  }

  static async notifyPayslipAvailable(payslipId, employeeId) {
    await this.createNotification({
      recipient: employeeId,
      title: 'Payslip Available',
      message: 'Your payslip is now available for download',
      type: 'payslip_available',
      module: 'payroll',
      referenceId: payslipId,
      priority: 'high',
      actionUrl: `/payroll/payslips/${payslipId}`,
      metadata: { payslipId }
    });
  }

  /**
   * Performance Notifications
   */
  static async notifyPerformanceReview(reviewId, employeeId, reviewerId) {
    await this.createNotification({
      recipient: employeeId,
      title: 'Performance Review Scheduled',
      message: 'You have a performance review scheduled',
      type: 'performance_review',
      module: 'performance',
      referenceId: reviewId,
      priority: 'high',
      actionRequired: true,
      actionUrl: `/performance/reviews/${reviewId}`,
      metadata: { reviewId, reviewerId }
    });
  }

  static async notifyGoalAssigned(goalId, employeeId) {
    await this.createNotification({
      recipient: employeeId,
      title: 'New Goal Assigned',
      message: 'A new goal has been assigned to you',
      type: 'goal_assigned',
      module: 'performance',
      referenceId: goalId,
      priority: 'medium',
      actionRequired: true,
      actionUrl: `/performance/goals/${goalId}`,
      metadata: { goalId }
    });
  }

  static async notifyGoalDeadline(goalId, employeeId, deadline) {
    await this.createNotification({
      recipient: employeeId,
      title: 'Goal Deadline Approaching',
      message: `Your goal deadline is approaching: ${deadline}`,
      type: 'goal_deadline',
      module: 'performance',
      referenceId: goalId,
      priority: 'high',
      actionUrl: `/performance/goals/${goalId}`,
      metadata: { goalId, deadline }
    });
  }

  /**
   * Training Notifications
   */
  static async notifyTrainingAssigned(trainingId, employeeIds) {
    const notificationData = {
      title: 'Training Assigned',
      message: 'You have been assigned to a new training program',
      type: 'training_assigned',
      module: 'training',
      referenceId: trainingId,
      priority: 'medium',
      actionRequired: true,
      actionUrl: `/training/${trainingId}`,
      metadata: { trainingId }
    };

    await this.sendBulkNotifications(employeeIds, notificationData);
  }

  static async notifyTrainingCompleted(trainingId, employeeId, managerIds) {
    const employee = await User.findById(employeeId);
    
    const notificationData = {
      title: 'Training Completed',
      message: `${employee.name} has completed the training`,
      type: 'training_completed',
      module: 'training',
      referenceId: trainingId,
      priority: 'low',
      actionUrl: `/training/${trainingId}`,
      metadata: { trainingId, employeeId, employeeName: employee.name }
    };

    await this.sendBulkNotifications(managerIds, notificationData);
  }

  static async notifyCertificateExpiring(certificationId, employeeId, managerIds, expiryDate) {
    const employee = await User.findById(employeeId);
    
    const notificationData = {
      title: 'Certificate Expiring Soon',
      message: `${employee.name}'s certificate is expiring on ${expiryDate}`,
      type: 'certificate_expiring',
      module: 'training',
      referenceId: certificationId,
      priority: 'high',
      actionRequired: true,
      actionUrl: `/training/certifications/${certificationId}`,
      metadata: { certificationId, employeeId, employeeName: employee.name, expiryDate }
    };

    await this.sendBulkNotifications([...managerIds, employeeId], notificationData);
  }

  /**
   * Recruitment Notifications
   */
  static async notifyInterviewScheduled(interviewId, candidateId, interviewerIds) {
    const notificationData = {
      title: 'Interview Scheduled',
      message: 'You have been scheduled for an interview',
      type: 'interview_scheduled',
      module: 'recruitment',
      referenceId: interviewId,
      priority: 'high',
      actionRequired: true,
      actionUrl: `/recruitment/interviews/${interviewId}`,
      metadata: { interviewId, candidateId }
    };

    await this.sendBulkNotifications(interviewerIds, notificationData);
  }

  static async notifyInterviewRescheduled(interviewId, candidateId, interviewerIds) {
    const notificationData = {
      title: 'Interview Rescheduled',
      message: 'Your interview has been rescheduled',
      type: 'interview_rescheduled',
      module: 'recruitment',
      referenceId: interviewId,
      priority: 'high',
      actionRequired: true,
      actionUrl: `/recruitment/interviews/${interviewId}`,
      metadata: { interviewId, candidateId }
    };

    await this.sendBulkNotifications(interviewerIds, notificationData);
  }

  static async notifyJobOffer(offerId, candidateId) {
    await this.createNotification({
      recipient: candidateId,
      title: 'Job Offer',
      message: 'Congratulations! You have received a job offer',
      type: 'job_offer',
      module: 'recruitment',
      referenceId: offerId,
      priority: 'urgent',
      actionRequired: true,
      actionUrl: `/recruitment/offers/${offerId}`,
      metadata: { offerId }
    });
  }

  /**
   * System Notifications
   */
  static async notifySystem(message, recipientIds, priority = 'medium') {
    const notificationData = {
      title: 'System Notification',
      message: message,
      type: 'system',
      module: 'system',
      priority: priority,
      metadata: { type: 'system' }
    };

    await this.sendBulkNotifications(recipientIds, notificationData);
  }

  /**
   * Get notifications for a user
   */
  static async getUserNotifications(userId, options = {}) {
    const {
      unreadOnly = false,
      type = null,
      limit = 20,
      skip = 0
    } = options;

    const query = { recipient: userId };
    if (unreadOnly) query.isRead = false;
    if (type) query.type = type;

    return Notification.find(query)
      .sort({ createdAt: -1 })
      .limit(limit)
      .skip(skip)
      .populate('recipient', 'name email')
      .populate('createdBy', 'name email');
  }

  /**
   * Mark notifications as read
   */
  static async markAsRead(userId, notificationIds = null) {
    return Notification.markAsRead(userId, notificationIds);
  }

  /**
   * Get unread count
   */
  static async getUnreadCount(userId) {
    return Notification.getUnreadCount(userId);
  }

  /**
   * Delete notification
   */
  static async deleteNotification(notificationId, userId) {
    return Notification.findOneAndDelete({
      _id: notificationId,
      recipient: userId
    });
  }

  /**
   * Clean up expired notifications
   */
  static async cleanupExpiredNotifications() {
    return Notification.deleteExpired();
  }
}

module.exports = NotificationService;