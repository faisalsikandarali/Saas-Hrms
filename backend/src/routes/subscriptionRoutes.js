const express = require('express');
const router = express.Router();
const { authenticate, authorize } = require('../middleware/authMiddleware');
const subscriptionController = require('../controllers/subscriptionController');

// 1. Current Tenant Subscription (accessible to logged in tenant users)
router.get('/current', authenticate, subscriptionController.getCurrentSubscription);

// 2. SaaS Super Admin Telemetry & All Subscriptions
router.get('/all', authenticate, authorize('super_admin'), subscriptionController.getAllSubscriptions);

// 3. Update Plan (Upgrade / Downgrade)
router.patch('/:orgId/plan', authenticate, authorize('super_admin', 'hr_manager'), subscriptionController.updatePlan);

// 4. Update Status (Suspend / Reactivate)
router.patch('/:orgId/status', authenticate, authorize('super_admin'), subscriptionController.updateStatus);

// 5. Record Invoice Payment
router.post('/:orgId/invoice', authenticate, authorize('super_admin'), subscriptionController.recordInvoice);

module.exports = router;
