import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider, useAuth } from './context/AuthContext'
import Landing from './pages/Landing'
import Login from './pages/Login'
import Register from './pages/Register'
import Modules from './pages/Modules'
import About from './pages/About'
import Contact from './pages/Contact'
import {
  SuperAdminDashboard,
  HRManagerDashboard,
  DepartmentManagerDashboard,
  PayrollFinanceDashboard,
  EmployeeDashboard,
  CEOAnalyticsDashboard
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
import TrainingManagement from './pages/TrainingManagement'
import RecruitmentManagement from './pages/RecruitmentManagement'
import ReportsManagement from './pages/ReportsManagement'
import SettingsManagement from './pages/SettingsManagement'
import NotificationCenter from './pages/NotificationCenter'
import DocumentManagement from './pages/DocumentManagement'
import FaceRegistration from './pages/FaceRegistration'
import Unauthorized from './pages/Unauthorized'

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
  
  // Redirect based on user role
  const roleDashboardMap = {
    'super_admin': '/super-admin',
    'hr_manager': '/hr-manager',
    'dept_manager': '/dept-manager',
    'payroll_finance': '/payroll-finance',
    'employee': '/employee',
    'ceo_analytics': '/ceo-analytics'
  };
  
  const dashboardPath = roleDashboardMap[user.role] || '/unauthorized';
  return <Navigate to={dashboardPath} replace />;
};

function App() {
  return (
    <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <AuthProvider>
        <Routes>
          {/* Public routes */}
          <Route path="/" element={<Landing />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/modules" element={<Modules />} />
          <Route path="/about" element={<About />} />
          <Route path="/contact" element={<Contact />} />
          
          {/* Dashboard Redirect - Role-based routing */}
          <Route path="/dashboard" element={
            <ProtectedRoute>
              <DashboardRedirect />
            </ProtectedRoute>
          } />
          
          {/* Protected Dashboard Routes - Role-based access */}
          <Route path="/super-admin" element={
            <ProtectedRoute allowedRoles={['super_admin']}>
              <SuperAdminDashboard />
            </ProtectedRoute>
          } />
          <Route path="/hr-manager" element={
            <ProtectedRoute allowedRoles={['hr_manager']}>
              <HRManagerDashboard />
            </ProtectedRoute>
          } />
          <Route path="/dept-manager" element={
            <ProtectedRoute allowedRoles={['dept_manager']}>
              <DepartmentManagerDashboard />
            </ProtectedRoute>
          } />
          <Route path="/payroll-finance" element={
            <ProtectedRoute allowedRoles={['payroll_finance']}>
              <PayrollFinanceDashboard />
            </ProtectedRoute>
          } />
          <Route path="/employee" element={
            <ProtectedRoute allowedRoles={['employee']}>
              <EmployeeDashboard />
            </ProtectedRoute>
          } />
          <Route path="/ceo-analytics" element={
            <ProtectedRoute allowedRoles={['ceo_analytics']}>
              <CEOAnalyticsDashboard />
            </ProtectedRoute>
          } />
          
          {/* Protected Management Routes - Role-based access */}
          <Route path="/organizations" element={
            <ProtectedRoute allowedRoles={['super_admin']}>
              <OrganizationManagement />
            </ProtectedRoute>
          } />
          <Route path="/branches" element={
            <ProtectedRoute allowedRoles={['super_admin']}>
              <BranchManagement />
            </ProtectedRoute>
          } />
          <Route path="/departments" element={
            <ProtectedRoute allowedRoles={['super_admin', 'hr_manager']}>
              <DepartmentManagement />
            </ProtectedRoute>
          } />
          <Route path="/designations" element={
            <ProtectedRoute allowedRoles={['super_admin', 'hr_manager']}>
              <DesignationManagement />
            </ProtectedRoute>
          } />
          <Route path="/teams" element={
            <ProtectedRoute allowedRoles={['super_admin', 'hr_manager', 'dept_manager']}>
              <TeamManagement />
            </ProtectedRoute>
          } />
          <Route path="/employees" element={
            <ProtectedRoute allowedRoles={['super_admin', 'hr_manager', 'dept_manager']}>
              <EmployeeManagement />
            </ProtectedRoute>
          } />
          <Route path="/shifts" element={
            <ProtectedRoute allowedRoles={['super_admin', 'hr_manager']}>
              <ShiftManagement />
            </ProtectedRoute>
          } />
          <Route path="/attendance" element={
            <ProtectedRoute allowedRoles={['super_admin', 'hr_manager', 'dept_manager', 'employee']}>
              <AttendanceManagement />
            </ProtectedRoute>
          } />
          <Route path="/leave" element={
            <ProtectedRoute allowedRoles={['super_admin', 'hr_manager', 'dept_manager', 'employee']}>
              <LeaveManagement />
            </ProtectedRoute>
          } />
          <Route path="/payroll" element={
            <ProtectedRoute allowedRoles={['super_admin', 'hr_manager', 'payroll_finance']}>
              <PayrollManagement />
            </ProtectedRoute>
          } />
          <Route path="/performance" element={
            <ProtectedRoute allowedRoles={['super_admin', 'hr_manager', 'dept_manager', 'employee']}>
              <PerformanceManagement />
            </ProtectedRoute>
          } />
          <Route path="/training" element={
            <ProtectedRoute allowedRoles={['super_admin', 'hr_manager', 'dept_manager']}>
              <TrainingManagement />
            </ProtectedRoute>
          } />
          <Route path="/recruitment" element={
            <ProtectedRoute allowedRoles={['super_admin', 'hr_manager']}>
              <RecruitmentManagement />
            </ProtectedRoute>
          } />
          <Route path="/reports" element={
            <ProtectedRoute allowedRoles={['super_admin', 'hr_manager', 'payroll_finance', 'ceo_analytics']}>
              <ReportsManagement />
            </ProtectedRoute>
          } />
          <Route path="/settings" element={
            <ProtectedRoute allowedRoles={['super_admin', 'hr_manager', 'dept_manager', 'payroll_finance', 'employee', 'ceo_analytics']}>
              <SettingsManagement />
            </ProtectedRoute>
          } />
          <Route path="/notifications" element={
            <ProtectedRoute allowedRoles={['super_admin', 'hr_manager', 'dept_manager', 'payroll_finance', 'employee', 'ceo_analytics']}>
              <NotificationCenter />
            </ProtectedRoute>
          } />
          <Route path="/documents" element={
            <ProtectedRoute allowedRoles={['super_admin', 'hr_manager', 'dept_manager', 'payroll_finance', 'employee', 'ceo_analytics']}>
              <DocumentManagement />
            </ProtectedRoute>
          } />
          <Route path="/face-registration" element={
            <ProtectedRoute allowedRoles={['super_admin', 'hr_manager', 'dept_manager', 'employee']}>
              <FaceRegistration />
            </ProtectedRoute>
          } />
          
          {/* Unauthorized Access Page */}
          <Route path="/unauthorized" element={<Unauthorized />} />
          
          {/* Fallback route */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  )
}

export default App