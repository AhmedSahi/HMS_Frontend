import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import LoginForm from './components/LoginForm';
import { ProtectedRoute } from './components/ProtectedRoute';

const AdminDashboard = () => <h2>Admin Dashboard (Full Access)</h2>;
const DoctorDashboard = () => <h2>Doctor Dashboard</h2>;
const PatientRecords = () => <h2>Patient Records View</h2>;

function AppRoutes() {
  const { isAuthenticated, logout, user } = useAuth();

  return (
    <div>
      {isAuthenticated && (
        <nav style={{ padding: '10px', background: '#f4f4f4', display: 'flex', gap: '15px', alignItems: 'center' }}>
          <span>Logged in as User ID: <strong>{user?.sub}</strong> ({user?.role || 'No Role'})</span>
          <button onClick={logout} style={{ padding: '5px 10px', cursor: 'pointer' }}>Logout</button>
        </nav>
      )}

      <Routes>
        <Route path="/login" element={!isAuthenticated ? <LoginForm /> : <Navigate to="/admin" />} />

        {/* Protected Admin Routes */}
        <Route element={<ProtectedRoute allowedRoles={['SUPER_ADMIN', 'ADMIN']} />}>
          <Route path="/admin" element={<AdminDashboard />} />
        </Route>

        {/* Protected Doctor Routes */}
        <Route element={<ProtectedRoute allowedRoles={['DOCTOR', 'ADMIN']} />}>
          <Route path="/doctor" element={<DoctorDashboard />} />
        </Route>

        {/* Granular Permission Protected Route */}
        <Route element={<ProtectedRoute requiredPermission="patient:read" />}>
          <Route path="/patients" element={<PatientRecords />} />
        </Route>

        <Route path="*" element={<Navigate to={isAuthenticated ? "/admin" : "/login"} />} />
      </Routes>
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </AuthProvider>
  );
}