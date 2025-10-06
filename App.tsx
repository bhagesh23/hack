import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { ThemeProvider } from './contexts/ThemeContext';

import RoleSelection from './pages/RoleSelection';
import Login from './pages/Login';
import Register from './pages/Register';
import StudentDashboard from './pages/StudentDashboard';
import HODDashboard from './pages/HODDashboard';
import AdminDashboard from './pages/AdminDashboard';
import NewBooking from './pages/NewBooking';
import BookingDetails from './pages/BookingDetails';
import CalendarView from './pages/CalendarView';
import FacilityManagement from './pages/FacilityManagement';
import Profile from './pages/Profile';
import UserManagement from './pages/admin/UserManagement';
import AuditLog from './pages/admin/AuditLog';
import Help from './pages/Help';
import ProtectedRoute from './components/ProtectedRoute';

function AppRoutes() {
  const { profile, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-100 dark:bg-slate-900 flex items-center justify-center">
        <p className="text-white">Loading application...</p>
      </div>
    );
  }

  return (
    <Routes>
      <Route path="/" element={!profile ? <RoleSelection /> : <Navigate to={`/dashboard/${profile.role}`} />} />
      <Route path="/login/:role" element={!profile ? <Login /> : <Navigate to={`/dashboard/${profile.role}`} />} />
      <Route path="/register/:role" element={!profile ? <Register /> : <Navigate to={`/dashboard/${profile.role}`} />} />

      {/* Protected Routes */}
      <Route element={<ProtectedRoute allowedRoles={['student']} />}>
        <Route path="/dashboard/student" element={<StudentDashboard />} />
      </Route>
      <Route element={<ProtectedRoute allowedRoles={['hod']} />}>
        <Route path="/dashboard/hod" element={<HODDashboard />} />
      </Route>
      <Route element={<ProtectedRoute allowedRoles={['admin']} />}>
        <Route path="/dashboard/admin" element={<AdminDashboard />} />
        <Route path="/admin/users" element={<UserManagement />} />
        <Route path="/admin/audit" element={<AuditLog />} />
      </Route>

      {/* Routes accessible by multiple authenticated roles */}
      <Route element={<ProtectedRoute allowedRoles={['student', 'hod', 'admin']} />}>
        <Route path="/booking/new" element={<NewBooking />} />
        <Route path="/booking/:id" element={<BookingDetails />} />
        <Route path="/calendar" element={<CalendarView />} />
        <Route path="/facilities" element={<FacilityManagement />} />
        <Route path="/profile" element={<Profile />} />
        <Route path="/help" element={<Help />} />
      </Route>

      <Route path="*" element={<Navigate to="/" />} />
    </Routes>
  );
}

function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <BrowserRouter>
          <AppRoutes />
        </BrowserRouter>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;