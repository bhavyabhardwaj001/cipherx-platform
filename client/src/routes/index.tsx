import React, { Suspense, lazy } from 'react';
import { Routes, Route } from 'react-router-dom';
import { RootLayout } from '../layouts/RootLayout';
import { LandingPage } from '../pages/LandingPage';
import { ProtectedRoute } from './ProtectedRoute';

const NotFoundPage = lazy(() =>
  import('../pages/NotFoundPage').then((m) => ({ default: m.NotFoundPage }))
);
const DemoDashboardPage = lazy(() =>
  import('../pages/DemoDashboardPage').then((m) => ({ default: m.DemoDashboardPage }))
);
const ArchitecturePage = lazy(() =>
  import('../pages/ArchitecturePage').then((m) => ({ default: m.ArchitecturePage }))
);
const TeamLoginPage = lazy(() =>
  import('../pages/auth/TeamLoginPage').then((m) => ({ default: m.TeamLoginPage }))
);
const StaffLoginPage = lazy(() =>
  import('../pages/auth/StaffLoginPage').then((m) => ({ default: m.StaffLoginPage }))
);
const UnauthorizedPage = lazy(() =>
  import('../pages/auth/UnauthorizedPage').then((m) => ({ default: m.UnauthorizedPage }))
);
const TeamDashboardPage = lazy(() =>
  import('../pages/participant/TeamDashboardPage').then((m) => ({ default: m.TeamDashboardPage }))
);
const TeamCheckinPage = lazy(() =>
  import('../pages/participant/TeamCheckinPage').then((m) => ({ default: m.TeamCheckinPage }))
);
const VolunteerDashboardPage = lazy(() =>
  import('../pages/volunteer/VolunteerDashboardPage').then((m) => ({
    default: m.VolunteerDashboardPage,
  }))
);
const AdminDashboardPage = lazy(() =>
  import('../pages/admin/AdminDashboardPage').then((m) => ({ default: m.AdminDashboardPage }))
);

const RouteFallback: React.FC = () => (
  <div className="flex-1 flex items-center justify-center p-8">
    <div className="font-mono text-xs uppercase tracking-widest text-emerald-400 animate-pulse">
      Initializing Module...
    </div>
  </div>
);

export const AppRoutes: React.FC = () => {
  return (
    <Suspense fallback={<RouteFallback />}>
      <Routes>
        <Route path="/" element={<RootLayout />}>
          {/* Public Routes */}
          <Route index element={<LandingPage />} />
          <Route path="demo" element={<DemoDashboardPage />} />
          <Route path="architecture" element={<ArchitecturePage />} />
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
    </Suspense>
  );
};
