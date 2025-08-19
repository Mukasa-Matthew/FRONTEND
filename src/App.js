import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import Login from './pages/Login';
import ForgotPassword from './pages/ForgotPassword';
import ResetPassword from './pages/ResetPassword';
import AdminDashboard from './pages/admin/Dashboard';
import AdminUsers from './pages/admin/UserManagement';
import Analytics from './pages/admin/Analytics';

import HostelMonitoring from './pages/admin/HostelMonitoring';
import FinancialOverview from './pages/admin/FinancialOverview';
import AdminRoomManagement from './pages/admin/RoomManagement';
import ClientRoomManagement from './pages/client/RoomManagement';
import SuperAdminDashboard from './pages/superadmin/Dashboard';
import SuperAdminLogin from './pages/superadmin/Login';
import ClientDashboard from './pages/client/Dashboard';
import ClientProfile from './pages/client/Profile';
import StudentRegistration from './pages/client/StudentRegistration';
import StudentList from './pages/client/StudentList';
import RoomAssignment from './pages/client/RoomAssignment';
import Payments from './pages/client/Payments';
import Communication from './pages/client/Communication';
import Expenses from './pages/client/Expenses';
import Inventory from './pages/client/Inventory';
import Reports from './pages/client/Reports';
import Layout from './components/Layout';
import ProtectedRoute from './components/ProtectedRoute';
import { Toaster } from 'react-hot-toast';

function AppRoutes() {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary-50 to-secondary-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-primary-600 mx-auto mb-4"></div>
          <p className="text-secondary-600 text-lg font-medium">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <Routes>
      {/* Public routes */}
      <Route path="/login" element={user ? <Navigate to="/" replace /> : <Login />} />
      <Route path="/super-admin/login" element={user ? <Navigate to="/superadmin" replace /> : <SuperAdminLogin />} />
      <Route path="/forgot-password" element={user ? <Navigate to="/" replace /> : <ForgotPassword />} />
      <Route path="/reset-password" element={user ? <Navigate to="/" replace /> : <ResetPassword />} />
      
      {/* Protected routes */}
      <Route path="/" element={
        <ProtectedRoute>
          <Layout />
        </ProtectedRoute>
      }>
        <Route index element={<Navigate to={user?.role === 'superadmin' ? '/superadmin' : user?.role === 'admin' ? '/admin' : '/client'} replace />} />
        
        {/* Admin routes */}
        <Route path="/admin" element={
          <ProtectedRoute requiredRole="admin">
            <AdminDashboard />
          </ProtectedRoute>
        } />
        <Route path="/admin/users" element={
          <ProtectedRoute requiredRole="admin">
            <AdminUsers />
          </ProtectedRoute>
        } />
        <Route path="/admin/hostels" element={
          <ProtectedRoute requiredRole="admin">
            <HostelMonitoring />
          </ProtectedRoute>
        } />
        <Route path="/admin/financial-overview" element={
          <ProtectedRoute requiredRole="admin">
            <FinancialOverview />
          </ProtectedRoute>
        } />
        <Route path="/admin/room-management" element={
          <ProtectedRoute requiredRole="admin">
            <AdminRoomManagement />
          </ProtectedRoute>
        } />
        {/* Super Admin routes */}
        <Route path="/superadmin" element={
          <ProtectedRoute requiredRole="superadmin">
            <SuperAdminDashboard />
          </ProtectedRoute>
        } />
        <Route path="/admin/analytics" element={
          <ProtectedRoute requiredRole="admin">
            <Analytics />
          </ProtectedRoute>
        } />

        
        {/* Client routes */}
        <Route path="/client" element={
          <ProtectedRoute requiredRole="client">
            <ClientDashboard />
          </ProtectedRoute>
        } />
        <Route path="/client/profile" element={
          <ProtectedRoute requiredRole="client">
            <ClientProfile />
          </ProtectedRoute>
        } />
        <Route path="/client/students/register" element={
          <ProtectedRoute requiredRole="client">
            <StudentRegistration />
          </ProtectedRoute>
        } />
        <Route path="/client/students" element={
          <ProtectedRoute requiredRole="client">
            <StudentList />
          </ProtectedRoute>
        } />
        <Route path="/client/rooms" element={
          <ProtectedRoute requiredRole="client">
            <RoomAssignment />
          </ProtectedRoute>
        } />
        <Route path="/client/room-management" element={
          <ProtectedRoute requiredRole="client">
            <ClientRoomManagement />
          </ProtectedRoute>
        } />
        <Route path="/client/payments" element={
          <ProtectedRoute requiredRole="client">
            <Payments />
          </ProtectedRoute>
        } />
        <Route path="/client/communication" element={
          <ProtectedRoute requiredRole="client">
            <Communication />
          </ProtectedRoute>
        } />
        <Route path="/client/expenses" element={
          <ProtectedRoute requiredRole="client">
            <Expenses />
          </ProtectedRoute>
        } />
        <Route path="/client/inventory" element={
          <ProtectedRoute requiredRole="client">
            <Inventory />
          </ProtectedRoute>
        } />
        <Route path="/client/reports" element={
          <ProtectedRoute requiredRole="client">
            <Reports />
          </ProtectedRoute>
        } />
      </Route>
      
      {/* Catch all route */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

function App() {
  return (
    <AuthProvider>
      <AppRoutes />
      <Toaster 
        position="top-right"
        toastOptions={{
          duration: 4000,
          style: {
            background: '#363636',
            color: '#fff',
          },
        }}
      />
    </AuthProvider>
  );
}

export default App;
