import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider, useAuth } from './context/AuthContext'
import { ThemeProvider } from './context/ThemeContext'
import Landing from './pages/Landing'
import Login from './pages/Login'
import Register from './pages/Register'
import Modules from './pages/Modules'
import About from './pages/About'
import Contact from './pages/Contact'
import {
  SuperAdminDashboard,
  SalesPortalDashboard,
  CompanyAdminDashboard,
  HRManagerDashboard,
  EmployeeDashboard
} from './pages/Dashboards'
import OrganizationManagement from './pages/OrganizationManagement'
import BranchManagement from './pages/BranchManagement'
import DepartmentManagement from './pages/DepartmentManagement'
import DesignationManagement from './pages/DesignationManagement'
import TeamManagement from './pages/TeamManagement'
import EmployeeManagement from './pages/EmployeeManagement'
import ShiftManagement from './pages/ShiftManagement'
import AttendanceManagement from './pages/AttendanceManagement'
import LeaveManagement from './pages/LeaveManagement'
import PayrollManagement from './pages/PayrollManagement'
import PerformanceManagement from './pages/PerformanceManagement'
import ReportsManagement from './pages/ReportsManagement'
import SettingsManagement from './pages/SettingsManagement'
import NotificationCenter from './pages/NotificationCenter'
import DocumentManagement from './pages/DocumentManagement'
import FaceRegistration from './pages/FaceRegistration'
import SelfFaceEnrollment from './pages/SelfFaceEnrollment'
import Unauthorized from './pages/Unauthorized'
import AICopilotWidget from './components/AICopilot/AICopilotWidget'
import './responsive.css'

// Protected Route Component with Role-based Access
const ProtectedRoute = ({ children, allowedRoles }) => {
  const { user, loading } = useAuth();
  
  if (loading) {
    return <div className="loading-screen">Loading...</div>;
  }
  
  if (!user) {
    return <Navigate to="/login" replace />;
  }
  
  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Navigate to="/unauthorized" replace />;
  }
  
  return children;
};

// Role-based Dashboard Redirect
const DashboardRedirect = () => {
  const { user, loading } = useAuth();
  
  if (loading) {
    return <div className="loading-screen">Loading...</div>;
  }
  
  if (!user) {
    return <Navigate to="/login" replace />;
  }
  
  // Redirect based on user role - SaaS Multi-Tenant Architecture
  const roleDashboardMap = {
    'super_admin': '/super-admin',
    'sales_agent': '/sales-portal',
    'company_admin': '/company-admin',
    'hr_manager': '/hr-manager',
    'employee': '/employee',
    'ceo_analytics': '/company-admin',
    'dept_manager': '/hr-manager',
    'payroll_finance': '/hr-manager'
  };
  
  const dashboardPath = roleDashboardMap[user.role] || '/unauthorized';
  return <Navigate to={dashboardPath} replace />;
};

function App() {
  return (
    <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <ThemeProvider>
        <AuthProvider>
        <Routes>
          {/* Public routes */}
          <Route path="/" element={<Landing />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/modules" element={<Modules />} />
          <Route path="/about" element={<About />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/enroll-face/:token" element={<SelfFaceEnrollment />} />
          
          {/* Dashboard Redirect - Role-based routing */}
          <Route path="/dashboard" element={
            <ProtectedRoute>
              <DashboardRedirect />
            </ProtectedRoute>
          } />
          
          {/* Core SaaS Dashboard Routes */}
          <Route path="/super-admin" element={
            <ProtectedRoute allowedRoles={['super_admin']}>
              <SuperAdminDashboard />
            </ProtectedRoute>
          } />
          <Route path="/sales-portal" element={
            <ProtectedRoute allowedRoles={['sales_agent', 'super_admin']}>
              <SalesPortalDashboard />
            </ProtectedRoute>
          } />
          <Route path="/company-admin" element={
            <ProtectedRoute allowedRoles={['company_admin', 'super_admin']}>
              <CompanyAdminDashboard />
            </ProtectedRoute>
          } />
          <Route path="/hr-manager" element={
            <ProtectedRoute allowedRoles={['hr_manager', 'company_admin', 'super_admin']}>
              <HRManagerDashboard />
            </ProtectedRoute>
          } />
          <Route path="/employee" element={
            <ProtectedRoute allowedRoles={['employee', 'hr_manager', 'company_admin', 'super_admin']}>
              <EmployeeDashboard />
            </ProtectedRoute>
          } />
          
          {/* Legacy route redirects to modern SaaS dashboards */}
          <Route path="/dept-manager" element={<Navigate to="/hr-manager" replace />} />
          <Route path="/payroll-finance" element={<Navigate to="/hr-manager" replace />} />
          <Route path="/ceo-analytics" element={<Navigate to="/company-admin" replace />} />
          
          {/* Protected Management Routes - Role-based access */}
          <Route path="/organizations" element={
            <ProtectedRoute allowedRoles={['super_admin']}>
              <OrganizationManagement />
            </ProtectedRoute>
          } />
          <Route path="/branches" element={
            <ProtectedRoute allowedRoles={['super_admin', 'company_admin']}>
              <BranchManagement />
            </ProtectedRoute>
          } />
          <Route path="/departments" element={
            <ProtectedRoute allowedRoles={['super_admin', 'company_admin', 'hr_manager']}>
              <DepartmentManagement />
            </ProtectedRoute>
          } />
          <Route path="/designations" element={
            <ProtectedRoute allowedRoles={['super_admin', 'company_admin', 'hr_manager']}>
              <DesignationManagement />
            </ProtectedRoute>
          } />
          <Route path="/teams" element={
            <ProtectedRoute allowedRoles={['super_admin', 'company_admin', 'hr_manager', 'dept_manager']}>
              <TeamManagement />
            </ProtectedRoute>
          } />
          <Route path="/employees" element={
            <ProtectedRoute allowedRoles={['super_admin', 'company_admin', 'hr_manager', 'dept_manager']}>
              <EmployeeManagement />
            </ProtectedRoute>
          } />
          <Route path="/shifts" element={
            <ProtectedRoute allowedRoles={['super_admin', 'company_admin', 'hr_manager']}>
              <ShiftManagement />
            </ProtectedRoute>
          } />
          <Route path="/attendance" element={
            <ProtectedRoute allowedRoles={['super_admin', 'company_admin', 'hr_manager', 'dept_manager', 'employee']}>
              <AttendanceManagement />
            </ProtectedRoute>
          } />
          <Route path="/leave" element={
            <ProtectedRoute allowedRoles={['super_admin', 'company_admin', 'hr_manager', 'dept_manager', 'employee']}>
              <LeaveManagement />
            </ProtectedRoute>
          } />
          <Route path="/payroll" element={
            <ProtectedRoute allowedRoles={['super_admin', 'company_admin', 'hr_manager', 'payroll_finance']}>
              <PayrollManagement />
            </ProtectedRoute>
          } />
          <Route path="/performance" element={
            <ProtectedRoute allowedRoles={['super_admin', 'company_admin', 'hr_manager', 'dept_manager', 'employee']}>
              <PerformanceManagement />
            </ProtectedRoute>
          } />
          <Route path="/reports" element={
            <ProtectedRoute allowedRoles={['super_admin', 'company_admin', 'hr_manager', 'payroll_finance', 'ceo_analytics']}>
              <ReportsManagement />
            </ProtectedRoute>
          } />
          <Route path="/settings" element={
            <ProtectedRoute allowedRoles={['super_admin', 'company_admin', 'hr_manager', 'dept_manager', 'payroll_finance', 'employee', 'ceo_analytics']}>
              <SettingsManagement />
            </ProtectedRoute>
          } />
          <Route path="/notifications" element={
            <ProtectedRoute allowedRoles={['super_admin', 'company_admin', 'hr_manager', 'dept_manager', 'payroll_finance', 'employee', 'ceo_analytics']}>
              <NotificationCenter />
            </ProtectedRoute>
          } />
          <Route path="/documents" element={
            <ProtectedRoute allowedRoles={['super_admin', 'company_admin', 'hr_manager', 'dept_manager', 'payroll_finance', 'employee', 'ceo_analytics']}>
              <DocumentManagement />
            </ProtectedRoute>
          } />
          <Route path="/face-registration" element={
            <ProtectedRoute allowedRoles={['super_admin', 'company_admin', 'hr_manager', 'dept_manager', 'employee']}>
              <FaceRegistration />
            </ProtectedRoute>
          } />
          
          {/* Unauthorized Access Page */}
          <Route path="/unauthorized" element={<Unauthorized />} />
          
          {/* Fallback route */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
        <AICopilotWidget />
      </AuthProvider>
    </ThemeProvider>
  </BrowserRouter>
  )
}

export default App