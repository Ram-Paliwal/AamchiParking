import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { ThemeProvider } from '@/contexts/ThemeContext';
import { AuthProvider, useAuth } from '@/contexts/AuthContext';
import { ParkingDataProvider } from '@/contexts/ParkingDataContext';
import { LandingPage } from '@/pages/LandingPage';
import { AuthPage } from '@/pages/AuthPage';
import { PublicExplorePage } from '@/pages/PublicExplorePage';
import { PublicQRZonePage } from '@/pages/PublicQRZonePage';
import { DriverDashboard } from '@/pages/driver/DriverDashboard';
import { AttendantDashboard } from '@/pages/attendant/AttendantDashboard';
import { AdminDashboard } from '@/pages/admin/AdminDashboard';
import type { UserRole } from '@/types/parking';

function ProtectedRoute({
  allowedRoles,
  children,
}: {
  allowedRoles: UserRole[];
  children: React.ReactNode;
}) {
  const { profile, loading } = useAuth();
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[var(--bg)] text-sm">
        Loading...
      </div>
    );
  }
  if (!profile) return <Navigate to="/auth" replace />;
  if (!allowedRoles.includes(profile.role)) {
    return <Navigate to="/dashboard" replace />;
  }
  return <>{children}</>;
}

function RoleRedirect() {
  const { profile, loading } = useAuth();
  if (loading) return null;
  if (!profile) return <Navigate to="/auth" replace />;
  if (profile.role === 'admin') return <Navigate to="/admin" replace />;
  if (profile.role === 'attendant') return <Navigate to="/attendant" replace />;
  return <Navigate to="/driver" replace />;
}

export function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <ParkingDataProvider>
          <BrowserRouter>
            <Routes>
              <Route path="/" element={<LandingPage />} />
              <Route path="/auth" element={<AuthPage />} />
              <Route path="/explore" element={<PublicExplorePage />} />
              <Route path="/zone/:id" element={<PublicQRZonePage />} />
              <Route path="/dashboard" element={<RoleRedirect />} />
              <Route
                path="/driver"
                element={
                  <ProtectedRoute allowedRoles={['driver', 'admin']}>
                    <DriverDashboard />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/attendant"
                element={
                  <ProtectedRoute allowedRoles={['attendant', 'admin']}>
                    <AttendantDashboard />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin"
                element={
                  <ProtectedRoute allowedRoles={['admin']}>
                    <AdminDashboard />
                  </ProtectedRoute>
                }
              />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </BrowserRouter>
        </ParkingDataProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;
