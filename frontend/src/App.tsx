import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Login        from './pages/Login';
import Dashboard    from './pages/Dashboard';
import Appointments from './pages/Appointments';
import Clients      from './pages/Clients';
import Inventory    from './pages/Inventory';
import BookAppointment from './pages/BookAppointment';
import Branches     from './pages/Branches';
import Roles        from './pages/Roles';
import UsersPage    from './pages/Users';

function PrivateRoute({ children }: { children: React.ReactNode }) {
  const { token } = useAuth();
  return token ? <>{children}</> : <Navigate to="/login" replace />;
}

function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/book"  element={<BookAppointment />} />

      <Route path="/dashboard"    element={<PrivateRoute><Dashboard /></PrivateRoute>} />
      <Route path="/appointments" element={<PrivateRoute><Appointments /></PrivateRoute>} />
      <Route path="/clients"      element={<PrivateRoute><Clients /></PrivateRoute>} />
      <Route path="/inventory"    element={<PrivateRoute><Inventory /></PrivateRoute>} />

      {/* Admin */}
      <Route path="/branches" element={<PrivateRoute><Branches /></PrivateRoute>} />
      <Route path="/roles"    element={<PrivateRoute><Roles /></PrivateRoute>} />
      <Route path="/users"    element={<PrivateRoute><UsersPage /></PrivateRoute>} />

      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </BrowserRouter>
  );
}