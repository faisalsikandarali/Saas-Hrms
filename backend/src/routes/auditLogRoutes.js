const express = require('express');
const router = express.Router();
const { authenticate, authorize } = require('../middleware/authMiddleware');
const {
  createAuditLog,
  getAllAuditLogs,
  getAuditLogById,
  getAuditLogsByEntity,
  getAuditStatistics,
  deleteAuditLogs
} = require('../controllers/auditLogController');

// Create Audit Log (usually called internally by middleware)
router.post('/audit-logs', authenticate, authorize('super_admin', 'hr_manager'), createAuditLog);

// Get All Audit Logs with Filters
router.get('/audit-logs', authenticate, authorize('super_admin', 'hr_manager'), getAllAuditLogs);

// Get Audit Statistics (must come before /:id)
router.get('/audit-logs/statistics', authenticate, authorize('super_admin', 'hr_manager'), getAuditStatistics);

// Get Audit Logs by Entity
router.get('/audit-logs/entity/:entityType/:entityId', authenticate, authorize('super_admin', 'hr_manager'), getAuditLogsByEntity);

// Get Audit Log by ID
router.get('/audit-logs/:id', authenticate, authorize('super_admin', 'hr_manager'), getAuditLogById);

// Delete Audit Logs (cleanup)
router.delete('/audit-logs', authenticate, authorize('super_admin'), deleteAuditLogs);

module.exports = router;
