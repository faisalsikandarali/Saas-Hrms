const fs = require('fs');
const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../.env') });
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const { prisma } = require('./config/prisma');

const app = express();
let dbConnected = false;

// Trust reverse proxy (Hostinger / Nginx / Cloudflare)
app.set('trust proxy', 1);

// Security & Middleware
app.use(
  helmet({
    contentSecurityPolicy: false,
    crossOriginEmbedderPolicy: false
  })
);

const allowedOrigins = process.env.ALLOWED_ORIGINS
  ? process.env.ALLOWED_ORIGINS.split(',').map((o) => o.trim()).filter(Boolean)
  : null;

app.use(
  cors({
    origin: allowedOrigins && allowedOrigins.length > 0 ? allowedOrigins : true,
    credentials: true
  })
);

app.use(
  '/api/',
  rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 1000,
    standardHeaders: true,
    legacyHeaders: false
  })
);

app.use(
  '/api/auth/login',
  rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 50,
    message: { success: false, error: 'Too many login attempts. Please try again later.' }
  })
);

app.use(express.json({ limit: '25mb' }));
app.use(express.urlencoded({ extended: true, limit: '25mb' }));

// Serve static files from uploads directory
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

// Serve Standalone Mobile Face Biometric Test Suite (only if face-scan folder exists)
const faceTestDir = path.join(__dirname, '../../face-scan/templates');
if (process.env.ENABLE_FACE_RECOGNITION === 'true' && fs.existsSync(faceTestDir)) {
  app.use('/face-test-assets', express.static(faceTestDir));
  app.get('/face-test', (req, res) => {
    res.sendFile(path.join(faceTestDir, 'test.html'));
  });
}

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
// Face Recognition Routes (feature-flagged; disabled by default until future rollout)
if (process.env.ENABLE_FACE_RECOGNITION === 'true') {
  app.use('/api/face', faceRoutes);
} else {
  app.use('/api/face', (req, res) => {
    res.status(503).json({
      success: false,
      disabled: true,
      message: 'Face recognition is temporarily disabled. Please use manual check-in/check-out.'
    });
  });
}
app.use('/api/subscription', subscriptionRoutes);
app.use('/api/saas', saasRoutes);
app.use('/api/company', companyAdminRoutes);
app.use('/api/documents', documentRoutes);
app.use('/api', auditLogRoutes);

// Serve Frontend Production Build (for Hostinger / single-server deployment)
const frontendDistPath = path.join(__dirname, '../../frontend/dist');
const hasFrontendBuild = fs.existsSync(path.join(frontendDistPath, 'index.html'));
if (hasFrontendBuild) {
  app.use(express.static(frontendDistPath));
}

// Basic Test Route (only when frontend dist is not present)
app.get('/', (req, res, next) => {
  if (hasFrontendBuild) return next();
  res.json({
    message: 'HRMS Backend Server is Running',
    status: 'active',
    database: dbConnected ? 'connected (MySQL)' : 'disconnected'
  });
});

// Health Check Route
app.get('/api/health', async (req, res) => {
  try {
    await prisma.$queryRaw`SELECT 1`;
    dbConnected = true;
    res.json({
      status: 'healthy',
      database: 'connected',
      engine: 'mysql',
      timestamp: new Date().toISOString()
    });
  } catch (err) {
    dbConnected = false;
    res.status(503).json({
      status: 'unhealthy',
      database: 'disconnected',
      engine: 'mysql',
      error: err.message,
      timestamp: new Date().toISOString()
    });
  }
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

// SPA fallback for frontend routes (must be before 404 handler)
app.get('*', (req, res, next) => {
  if (hasFrontendBuild && !req.path.startsWith('/api') && !req.path.startsWith('/uploads')) {
    return res.sendFile(path.join(frontendDistPath, 'index.html'));
  }
  return next();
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

// MySQL / Prisma Connection
const connectDB = async () => {
  try {
    console.log('🔗 Attempting to connect to MySQL (Prisma)...');
    await prisma.$connect();
    await prisma.$queryRaw`SELECT 1`;
    dbConnected = true;
    console.log('✅ MySQL Connected Successfully via Prisma');
    console.log('📊 Database Connection Status: Connected (MySQL)');
  } catch (error) {
    dbConnected = false;
    console.error('❌ MySQL Connection Error:', error.message);
    console.log('⚠️  Running without database connection (some features may not work)');
  }
};

connectDB();

module.exports = app;