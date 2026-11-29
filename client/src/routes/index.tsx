import React from 'react';
import { Routes, Route } from 'react-router-dom';
import { RootLayout } from '../layouts/RootLayout';
import { LandingPage } from '../pages/LandingPage';
import { NotFoundPage } from '../pages/NotFoundPage';
import { TeamLoginPage } from '../pages/auth/TeamLoginPage';
import { StaffLoginPage } from '../pages/auth/StaffLoginPage';
import { UnauthorizedPage } from '../pages/auth/UnauthorizedPage';
import { TeamDashboardPage } from '../pages/participant/TeamDashboardPage';
import { TeamCheckinPage } from '../pages/participant/TeamCheckinPage';
import { VolunteerDashboardPage } from '../pages/volunteer/VolunteerDashboardPage';
import { AdminDashboardPage } from '../pages/admin/AdminDashboardPage';
import { ProtectedRoute } from './ProtectedRoute';

export const AppRoutes: React.FC = () => {
  return (
    <Routes>
      <Route path="/" element={<RootLayout />}>
        {/* Public Routes */}
        <Route index element={<LandingPage />} />
        <Route path="login/team" element={<TeamLoginPage />} />
        <Route path="login/staff" element={<StaffLoginPage />} />
        <Route path="unauthorized" element={<UnauthorizedPage />} />

        {/* Protected Participant Routes */}
        <Route
          path="team/dashboard"
          element={
            <ProtectedRoute allowedRoles={['team']}>
              <TeamDashboardPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="team/checkin"
          element={
            <ProtectedRoute allowedRoles={['team']}>
              <TeamCheckinPage />
            </ProtectedRoute>
          }
        />

        {/* Protected Volunteer Route */}
        <Route
          path="volunteer/dashboard"
          element={
            <ProtectedRoute allowedRoles={['volunteer', 'admin']}>
              <VolunteerDashboardPage />
            </ProtectedRoute>
          }
        />

        {/* Protected Admin Route */}
        <Route
          path="admin/dashboard"
          element={
            <ProtectedRoute allowedRoles={['admin']}>
              <AdminDashboardPage />
            </ProtectedRoute>
          }
        />

        {/* 404 Fallback */}
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
};
