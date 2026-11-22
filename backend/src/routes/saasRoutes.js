const express = require('express');
const router = express.Router();
const saasController = require('../controllers/saasController');
const { authenticate, authorize } = require('../middleware/authMiddleware');

// All SaaS SuperAdmin platform routes require 'super_admin' authentication
router.use(authenticate);
router.use(authorize('super_admin'));

router.get('/companies-overview', saasController.getCompaniesOverview);
router.post('/register-company', saasController.registerCompany);

module.exports = router;
