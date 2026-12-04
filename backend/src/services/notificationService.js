const { prisma, withCompat } = require('../config/prisma');

async function getDisplayName(userOrEmpId) {
  if (!userOrEmpId) return 'Employee';
  const u = await prisma.user.findUnique({ where: { id: userOrEmpId }, select: { name: true } });
  if (u?.name) return u.name;
  const emp = await prisma.employee.findUnique({
    where: { id: userOrEmpId },
    select: { firstName: true, lastName: true }
  });
  if (emp) return `${emp.firstName} ${emp.lastName}`.trim();
  return 'Employee';
}

async function resolveUserId(userOrEmpId) {
  if (!userOrEmpId) return null;
  const u = await prisma.user.findUnique({ where: { id: userOrEmpId }, select: { id: true } });
  if (u) return u.id;
  const emp = await prisma.employee.findUnique({ where: { id: userOrEmpId }, select: { userId: true } });
  return emp?.userId || null;
}

class NotificationService {
  static async createNotification(data) {
    try {
      const recipientId = await resolveUserId(data.recipientId || data.recipient);
      if (!recipientId) return null;
      const notification = await prisma.notification.create({
        data: {
          recipientId,
          title: data.title,
          message: data.message,
          type: data.type,
          module: data.module,
          referenceId: data.referenceId || null,
          priority: data.priority || 'medium',
          actionRequired: Boolean(data.actionRequired),
          actionUrl: data.actionUrl || null,
          expiresAt: data.expiresAt || null,
          metadata: data.metadata || {},
          createdById: data.createdById || data.createdBy || null
        }
      });
      return withCompat(notification);
    } catch (error) {
      console.error('❌ Notification creation error:', error.message);
      return null;
    }
  }

  static async sendBulkNotifications(recipients, notificationData) {
    try {
      if (!Array.isArray(recipients) || recipients.length === 0) return [];
      const rows = recipients.filter(Boolean).map(recipientId => ({
        recipientId,
        title: notificationData.title,
        message: notificationData.message,
        type: notificationData.type,
        module: notificationData.module,
        referenceId: notificationData.referenceId || null,
        priority: notificationData.priority || 'medium',
        actionRequired: Boolean(notificationData.actionRequired),
        actionUrl: notificationData.actionUrl || null,
        metadata: notificationData.metadata || {}
      }));
      if (rows.length === 0) return [];
      await prisma.notification.createMany({ data: rows });
      return rows;
    } catch (error) {
      console.error('❌ Bulk notification error:', error.message);
      return [];
    }
  }

  static async notifyLeaveRequest(leaveId, employeeId, managerIds) {
    const empName = await getDisplayName(employeeId);
    await this.sendBulkNotifications(managerIds, {
      title: 'New Leave Request',
      message: `${empName} has submitted a leave request`,
      type: 'leave_request',
      module: 'leave',
      referenceId: leaveId,
      priority: 'medium',
      actionRequired: true,
      actionUrl: `/leave/requests/${leaveId}`,
      metadata: { employeeId, employeeName: empName }
    });
  }

  static async notifyLeaveApproved(leaveId, employeeId) {
    await this.createNotification({
      recipientId: employeeId,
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
      recipientId: employeeId,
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

  static async notifyCheckIn(attendanceId, employeeId, managerIds) {
    const empName = await getDisplayName(employeeId);
    await this.sendBulkNotifications(managerIds, {
      title: 'Employee Checked In',
      message: `${empName} has checked in`,
      type: 'attendance_checkin',
      module: 'attendance',
      referenceId: attendanceId,
      priority: 'low',
      actionUrl: `/attendance/${attendanceId}`,
      metadata: { employeeId, employeeName: empName }
    });
  }

  static async notifyCheckOut(attendanceId, employeeId, managerIds) {
    const empName = await getDisplayName(employeeId);
    await this.sendBulkNotifications(managerIds, {
      title: 'Employee Checked Out',
      message: `${empName} has checked out`,
      type: 'attendance_checkout',
      module: 'attendance',
      referenceId: attendanceId,
      priority: 'low',
      actionUrl: `/attendance/${attendanceId}`,
      metadata: { employeeId, employeeName: empName }
    });
  }

  static async notifyLateAttendance(attendanceId, employeeId, managerIds) {
    const empName = await getDisplayName(employeeId);
    await this.sendBulkNotifications(managerIds, {
      title: 'Late Attendance Alert',
      message: `${empName} was late today`,
      type: 'attendance_late',
      module: 'attendance',
      referenceId: attendanceId,
      priority: 'medium',
      actionUrl: `/attendance/${attendanceId}`,
      metadata: { employeeId, employeeName: empName }
    });
  }

  static async notifyMissingAttendance(employeeId, managerIds, date) {
    const empName = await getDisplayName(employeeId);
    await this.sendBulkNotifications(managerIds, {
      title: 'Missing Attendance',
      message: `${empName} did not check in on ${date}`,
      type: 'attendance_missing',
      module: 'attendance',
      priority: 'high',
      actionRequired: true,
      actionUrl: `/attendance?date=${date}`,
      metadata: { employeeId, employeeName: empName, date }
    });
  }

  static async notifyAttendanceCorrection(correctionId, managerIds) {
    await this.sendBulkNotifications(managerIds, {
      title: 'Attendance Correction Request',
      message: 'An employee has requested attendance correction',
      type: 'attendance_correction',
      module: 'attendance',
      referenceId: correctionId,
      priority: 'medium',
      actionRequired: true,
      actionUrl: `/attendance/corrections/${correctionId}`,
      metadata: { correctionId }
    });
  }

  static async notifyPayrollGenerated(payrollId, employeeIds) {
    await this.sendBulkNotifications(employeeIds, {
      title: 'Payroll Generated',
      message: 'New payroll has been generated',
      type: 'payroll_generated',
      module: 'payroll',
      referenceId: payrollId,
      priority: 'high',
      actionUrl: `/payroll/${payrollId}`,
      metadata: { payrollId }
    });
  }

  static async notifyPayslipAvailable(payslipId, employeeId) {
    await this.createNotification({
      recipientId: employeeId,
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

  static async notifyPerformanceReview(reviewId, employeeId, reviewerId) {
    await this.createNotification({
      recipientId: employeeId,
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
      recipientId: employeeId,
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
      recipientId: employeeId,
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

  static async notifySystem(message, recipientIds, priority = 'medium') {
    await this.sendBulkNotifications(recipientIds, {
      title: 'System Notification',
      message,
      type: 'system',
      module: 'system',
      priority,
      metadata: { type: 'system' }
    });
  }

  static async getUserNotifications(userId, options = {}) {
    const { unreadOnly = false, type = null, limit = 20, skip = 0 } = options;
    const where = { recipientId: userId };
    if (unreadOnly) where.isRead = false;
    if (type) where.type = type;

    const list = await prisma.notification.findMany({
      where,
      include: { recipient: { select: { id: true, name: true, email: true } } },
      orderBy: { createdAt: 'desc' },
      take: limit,
      skip
    });
    return withCompat(list);
  }

  static async markAsRead(userId, notificationIds = null) {
    const where = { recipientId: userId, isRead: false };
    if (Array.isArray(notificationIds) && notificationIds.length > 0) {
      where.id = { in: notificationIds };
    }
    return prisma.notification.updateMany({ where, data: { isRead: true } });
  }

  static async getUnreadCount(userId) {
    return prisma.notification.count({ where: { recipientId: userId, isRead: false } });
  }

  static async deleteNotification(notificationId, userId) {
    return prisma.notification.deleteMany({
      where: { id: notificationId, recipientId: userId }
    });
  }

  static async cleanupExpiredNotifications() {
    return prisma.notification.deleteMany({
      where: { expiresAt: { lt: new Date() } }
    });
  }
}

module.exports = NotificationService;
