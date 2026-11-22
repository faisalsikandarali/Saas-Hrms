const express = require('express');
const router = express.Router();
const companyAdminController = require('../controllers/companyAdminController');
const { authenticate, authorize } = require('../middleware/authMiddleware');
const { enforceTenantIsolation, checkSubscriptionStatus } = require('../middleware/tenantMiddleware');

// Protected for Company Super Admin ('company_admin' or 'super_admin')
router.use(authenticate);
router.use(authorize('company_admin', 'super_admin'));
router.use(enforceTenantIsolation);
router.use(checkSubscriptionStatus);

// Overview & Profile
router.get('/overview', companyAdminController.getCompanyOverview);
router.get('/profile', companyAdminController.getCompanyProfile);
router.patch('/profile', companyAdminController.updateCompanyProfile);

// User & HR Management
router.get('/users', companyAdminController.getCompanyUsers);
router.post('/users', companyAdminController.createCompanyUser);
router.patch('/users/:id/password', companyAdminController.resetUserPassword);
router.patch('/users/:id/status', companyAdminController.toggleUserStatus);
router.delete('/users/:id', companyAdminController.deleteCompanyUser);

module.exports = router;
