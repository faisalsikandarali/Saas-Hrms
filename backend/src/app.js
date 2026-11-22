const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../.env') });
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dns = require('dns');

// Force DNS servers to resolve SRV records
dns.setServers(['8.8.8.8', '8.8.4.4', '1.1.1.1']);

const app = express();
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/hrms';

// Middleware
app.use(cors());
app.use(express.json({ limit: '25mb' }));
app.use(express.urlencoded({ extended: true, limit: '25mb' }));

// Serve static files from uploads directory
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

// Serve Standalone Mobile Face Biometric Test Suite
app.use('/face-test-assets', express.static(path.join(__dirname, '../../face-scan/templates')));
app.get('/face-test', (req, res) => {
  res.sendFile(path.join(__dirname, '../../face-scan/templates/test.html'));
});

// Import routes
const authRoutes = require('./routes/authRoutes');
const organizationRoutes = require('./routes/organizationRoutes');
const branchRoutes = require('./routes/branchRoutes');
const departmentRoutes = require('./routes/departmentRoutes');
const designationRoutes = require('./routes/designationRoutes');
const teamRoutes = require('./routes/teamRoutes');
const employeeRoutes = require('./routes/employeeRoutes');
const shiftRoutes = require('./routes/shiftRoutes');
const attendanceRoutes = require('./routes/attendanceRoutes');
const leaveRoutes = require('./routes/leaveRoutes');
const payrollRoutes = require('./routes/payrollRoutes');
const performanceRoutes = require('./routes/performanceRoutes');
const reportsRoutes = require('./routes/reportsRoutes');
const settingsRoutes = require('./routes/settingsRoutes');
const notificationRoutes = require('./routes/notificationRoutes');
const auditLogRoutes = require('./routes/auditLogRoutes');
const aiCopilotRoutes = require('./routes/aiCopilotRoutes');
const demoRoutes = require('./routes/demoRoutes');
const faceRoutes = require('./routes/faceRoutes');
const subscriptionRoutes = require('./routes/subscriptionRoutes');
const saasRoutes = require('./routes/saasRoutes');
const companyAdminRoutes = require('./routes/companyAdminRoutes');
const documentRoutes = require('./routes/documentRoutes');

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/organizations', organizationRoutes);
app.use('/api/branches', branchRoutes);
app.use('/api/departments', departmentRoutes);
app.use('/api/designations', designationRoutes);
app.use('/api/teams', teamRoutes);
app.use('/api/employees', employeeRoutes);
app.use('/api/shifts', shiftRoutes);
app.use('/api/attendance', attendanceRoutes);
app.use('/api/leave', leaveRoutes);
app.use('/api/payroll', payrollRoutes);
app.use('/api/performance', performanceRoutes);
app.use('/api/reports', reportsRoutes);
app.use('/api/settings', settingsRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/ai', aiCopilotRoutes);
app.use('/api/demo', demoRoutes);
app.use('/api/face', faceRoutes);
app.use('/api/subscription', subscriptionRoutes);
app.use('/api/saas', saasRoutes);
app.use('/api/company', companyAdminRoutes);
app.use('/api/documents', documentRoutes);
app.use('/api', auditLogRoutes);

// Basic Test Route
app.get('/', (req, res) => {
  res.json({
    message: 'HRMS Backend Server is Running',
    status: 'active',
    database: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected'
  });
});

// Health Check Route
app.get('/api/health', (req, res) => {
  res.json({
    status: 'healthy',
    database: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected',
    timestamp: new Date().toISOString()
  });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('❌ Error:', err.message);
  console.error('📍 Stack:', err.stack);
  res.status(err.status || 500).json({
    success: false,
    error: err.message,
    stack: process.env.NODE_ENV === 'development' ? err.stack : undefined
  });
});

// 404 handler
app.use((req, res) => {
  console.log('⚠️  Route not found:', req.method, req.path);
  res.status(404).json({
    success: false,
    error: 'Route not found',
    path: req.path
  });
});

// MongoDB Connection
const connectDB = async () => {
  try {
    console.log('🔗 Attempting to connect to MongoDB...');
    await mongoose.connect(MONGODB_URI, {
      serverSelectionTimeoutMS: 30000,
      socketTimeoutMS: 45000,
      connectTimeoutMS: 30000,
      maxPoolSize: 10,
      minPoolSize: 2,
      retryWrites: true,
      w: 'majority',
      family: 4,
      ssl: true
    });
    console.log('✅ MongoDB Connected Successfully');
    console.log('📊 Database Connection Status:', mongoose.connection.readyState === 1 ? 'Connected' : 'Disconnected');
  } catch (error) {
    console.error('❌ MongoDB Connection Error:', error.message);
    console.error('🔍 Error Details:', error);
    console.log('⚠️  Running without database connection (some features may not work)');
  }
};

connectDB();

module.exports = app;