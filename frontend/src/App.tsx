import { Routes, Route, Navigate } from 'react-router-dom'
import { useAuth } from '@/context/AuthContext'

// Layouts
import DashboardLayout from '@/layouts/DashboardLayout'
import AuthLayout from '@/layouts/AuthLayout'

// Protected Route
import ProtectedRoute from '@/routes/ProtectedRoute'

// Public Pages
import Landing from '@/pages/public/Landing'
import Login from '@/pages/public/Login'
import Register from '@/pages/public/Register'
import ForgotPassword from '@/pages/public/ForgotPassword'

// Dashboard
import Dashboard from '@/pages/dashboard/Dashboard'

// Appointments
import Appointments from '@/pages/appointments/Appointments'
import BookAppointment from '@/pages/appointments/BookAppointment'

// Medical
import Prescriptions from '@/pages/prescriptions/Prescriptions'
import MedicalRecords from '@/pages/medical/MedicalRecords'

// Notifications & Settings
import Notifications from '@/pages/notifications/Notifications'
import Settings from '@/pages/settings/Settings'

// Doctor
import Schedule from '@/pages/doctor/Schedule'
import Patients from '@/pages/doctor/Patients'

// Admin
import AdminUsers from '@/pages/admin/AdminUsers'
import DoctorApprovals from '@/pages/admin/DoctorApprovals'
import Departments from '@/pages/admin/Departments'
import AuditLogs from '@/pages/admin/AuditLogs'
import Analytics from '@/pages/admin/Analytics'

import { Loader2 } from 'lucide-react'

function AppLoading() {
  return (
    <div className="min-h-screen flex items-center justify-center">
      <Loader2 className="w-8 h-8 animate-spin text-primary" />
    </div>
  )
}

export default function App() {
  const { isLoading } = useAuth()

  if (isLoading) return <AppLoading />

  return (
    <Routes>
      {/* Public */}
      <Route path="/" element={<Landing />} />

      {/* Auth */}
      <Route element={<AuthLayout />}>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
      </Route>

      {/* Protected Dashboard */}
      <Route element={<ProtectedRoute><DashboardLayout /></ProtectedRoute>}>
        <Route path="/dashboard" element={<Dashboard />} />

        {/* Shared */}
        <Route path="/appointments" element={<Appointments />} />
        <Route path="/prescriptions" element={<Prescriptions />} />
        <Route path="/medical-records" element={<MedicalRecords />} />
        <Route path="/notifications" element={<Notifications />} />
        <Route path="/settings" element={<Settings />} />

        {/* Patient only */}
        <Route path="/appointments/book" element={
          <ProtectedRoute roles={['PATIENT']}><BookAppointment /></ProtectedRoute>
        } />

        {/* Doctor only */}
        <Route path="/schedule" element={
          <ProtectedRoute roles={['DOCTOR']}><Schedule /></ProtectedRoute>
        } />
        <Route path="/patients" element={
          <ProtectedRoute roles={['DOCTOR', 'ADMIN']}><Patients /></ProtectedRoute>
        } />

        {/* Admin only */}
        <Route path="/admin/users" element={
          <ProtectedRoute roles={['ADMIN']}><AdminUsers /></ProtectedRoute>
        } />
        <Route path="/admin/approvals" element={
          <ProtectedRoute roles={['ADMIN']}><DoctorApprovals /></ProtectedRoute>
        } />
        <Route path="/admin/departments" element={
          <ProtectedRoute roles={['ADMIN']}><Departments /></ProtectedRoute>
        } />
        <Route path="/admin/analytics" element={
          <ProtectedRoute roles={['ADMIN']}><Analytics /></ProtectedRoute>
        } />
        <Route path="/admin/audit-logs" element={
          <ProtectedRoute roles={['ADMIN']}><AuditLogs /></ProtectedRoute>
        } />
      </Route>

      {/* Fallback */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
