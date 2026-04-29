import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'sonner';
import { AuthProvider, useAuth } from './context/AuthContext';

// Layout
import DashboardLayout from './layouts/DashboardLayout';

// Pages
import Login from './pages/Login';
import Unauthorized from './pages/Unauthorized';
import Dashboard from './pages/Dashboard';
import Profile from './pages/Profile';

// Patients
import PatientList from './pages/patients/PatientList';
import PatientForm from './pages/patients/PatientForm';
import PatientDetails from './pages/patients/PatientDetails';

// Doctors
import DoctorList from './pages/doctors/DoctorList';
import DoctorForm from './pages/doctors/DoctorForm';
import DoctorSchedule from './pages/doctors/DoctorSchedule';

// Appointments
import AppointmentList from './pages/appointments/AppointmentList';
import AppointmentBooking from './pages/appointments/AppointmentBooking';

// Prescriptions
import PrescriptionList from './pages/prescriptions/PrescriptionList';
import PrescriptionForm from './pages/prescriptions/PrescriptionForm';

// Billing
import BillingList from './pages/billing/BillingList';
import BillingForm from './pages/billing/BillingForm';

// ────────────────────────────────────────────────
// Guard Components
// ────────────────────────────────────────────────

/**
 * Redirects to /login if not authenticated.
 * Redirects to /unauthorized if role is not in allowedRoles.
 */
const ProtectedRoute = ({ children, allowedRoles }) => {
  const { user, isAuthenticated } = useAuth();
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  if (allowedRoles && !allowedRoles.includes(user?.role)) return <Navigate to="/unauthorized" replace />;
  return children;
};

/**
 * Redirects logged-in users away from the login page to their dashboard.
 */
const PublicRoute = ({ children }) => {
  const { isAuthenticated } = useAuth();
  if (isAuthenticated) return <Navigate to="/dashboard" replace />;
  return children;
};

// ────────────────────────────────────────────────
// Route Definitions
// ────────────────────────────────────────────────

function AppRoutes() {
  return (
    <Routes>
      {/* Public */}
      <Route path="/" element={<Navigate to="/login" replace />} />
      <Route
        path="/login"
        element={
          <PublicRoute>
            <Login />
          </PublicRoute>
        }
      />
      <Route path="/unauthorized" element={<Unauthorized />} />

      {/* Protected — all routes under DashboardLayout */}
      <Route
        element={
          <ProtectedRoute>
            <DashboardLayout />
          </ProtectedRoute>
        }
      >
        {/* Dashboard */}
        <Route path="/dashboard" element={<Dashboard />} />

        {/* Profile */}
        <Route path="/profile" element={<Profile />} />

        {/* ── Patients ── */}
        <Route
          path="/patients"
          element={
            <ProtectedRoute allowedRoles={['admin', 'receptionist', 'doctor']}>
              <PatientList />
            </ProtectedRoute>
          }
        />
        <Route
          path="/patients/new"
          element={
            <ProtectedRoute allowedRoles={['admin', 'receptionist']}>
              <PatientForm />
            </ProtectedRoute>
          }
        />
        <Route
          path="/patients/:id"
          element={
            <ProtectedRoute allowedRoles={['admin', 'receptionist', 'doctor']}>
              <PatientDetails />
            </ProtectedRoute>
          }
        />
        <Route
          path="/patients/:id/edit"
          element={
            <ProtectedRoute allowedRoles={['admin', 'receptionist']}>
              <PatientForm />
            </ProtectedRoute>
          }
        />

        {/* ── Doctors ── */}
        <Route path="/doctors" element={<DoctorList />} />
        <Route
          path="/doctors/new"
          element={
            <ProtectedRoute allowedRoles={['admin']}>
              <DoctorForm />
            </ProtectedRoute>
          }
        />
        <Route
          path="/doctors/:id/edit"
          element={
            <ProtectedRoute allowedRoles={['admin']}>
              <DoctorForm />
            </ProtectedRoute>
          }
        />
        <Route
          path="/doctors/:id/schedule"
          element={
            <ProtectedRoute allowedRoles={['admin', 'doctor']}>
              <DoctorSchedule />
            </ProtectedRoute>
          }
        />

        {/* ── Appointments ── */}
        <Route
          path="/appointments"
          element={
            <ProtectedRoute allowedRoles={['admin', 'receptionist']}>
              <AppointmentList myView={false} />
            </ProtectedRoute>
          }
        />
        <Route
          path="/appointments/my"
          element={
            <ProtectedRoute allowedRoles={['doctor', 'patient']}>
              <AppointmentList myView={true} />
            </ProtectedRoute>
          }
        />
        <Route
          path="/appointments/book"
          element={
            <ProtectedRoute allowedRoles={['admin', 'receptionist', 'patient']}>
              <AppointmentBooking />
            </ProtectedRoute>
          }
        />

        {/* ── Prescriptions ── */}
        <Route
          path="/prescriptions"
          element={
            <ProtectedRoute allowedRoles={['admin']}>
              <PrescriptionList myView={false} />
            </ProtectedRoute>
          }
        />
        <Route
          path="/prescriptions/my"
          element={
            <ProtectedRoute allowedRoles={['doctor', 'patient']}>
              <PrescriptionList myView={true} />
            </ProtectedRoute>
          }
        />
        <Route
          path="/prescriptions/new"
          element={
            <ProtectedRoute allowedRoles={['doctor']}>
              <PrescriptionForm />
            </ProtectedRoute>
          }
        />
        <Route
          path="/prescriptions/:id/edit"
          element={
            <ProtectedRoute allowedRoles={['doctor']}>
              <PrescriptionForm />
            </ProtectedRoute>
          }
        />

        {/* ── Billing ── */}
        <Route
          path="/billing"
          element={
            <ProtectedRoute allowedRoles={['admin', 'receptionist']}>
              <BillingList myView={false} />
            </ProtectedRoute>
          }
        />
        <Route
          path="/billing/my"
          element={
            <ProtectedRoute allowedRoles={['patient']}>
              <BillingList myView={true} />
            </ProtectedRoute>
          }
        />
        <Route
          path="/billing/new"
          element={
            <ProtectedRoute allowedRoles={['admin', 'receptionist']}>
              <BillingForm />
            </ProtectedRoute>
          }
        />
      </Route>

      {/* Catch all */}
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
}

// ────────────────────────────────────────────────
// App Root
// ────────────────────────────────────────────────

function App() {
  return (
    <BrowserRouter>
      {/* AuthProvider inside BrowserRouter because it uses useNavigate */}
      <AuthProvider>
        <Toaster
          position="top-right"
          richColors
          toastOptions={{
            style: { fontFamily: 'Inter, system-ui, sans-serif', fontSize: '13px' },
          }}
        />
        <AppRoutes />
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;