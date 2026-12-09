import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { ProtectedRoute } from './components/ProtectedRoute';
import { StoreProvider } from './context/StoreContext';
import { AnalyticsPage } from './pages/AnalyticsPage';
import { CoreModulesPage } from './pages/CoreModulesPage';
import { DashboardPage } from './pages/DashboardPage';
import { DirectoryPage } from './pages/DirectoryPage';
import { LandingPage } from './pages/LandingPage';
import { LoginPage } from './pages/LoginPage';
import { NotificationsPage } from './pages/NotificationsPage';
import { PlatformAdminPage } from './pages/PlatformAdminPage';
import { PublicVillagePage } from './pages/PublicVillagePage';
import { WebsiteBuilderPage } from './pages/WebsiteBuilderPage';
import { WorkflowsPage } from './pages/WorkflowsPage';

export const App: React.FC = () => {
  return (
    <StoreProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/village/:slug" element={<PublicVillagePage />} />

          {/* Publicly browsable Core Module routes (Section 3) */}
          <Route path="/modules/:module" element={<CoreModulesPage />} />

          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <DashboardPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/directory"
            element={
              <ProtectedRoute>
                <DirectoryPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/builder"
            element={
              <ProtectedRoute allowedRoles={['platform_admin', 'village_admin']}>
                <WebsiteBuilderPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/workflows/:workflow"
            element={
              <ProtectedRoute>
                <WorkflowsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/notifications"
            element={
              <ProtectedRoute>
                <NotificationsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/analytics"
            element={
              <ProtectedRoute allowedRoles={['platform_admin', 'village_admin']}>
                <AnalyticsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin"
            element={
              <ProtectedRoute allowedRoles={['platform_admin']}>
                <PlatformAdminPage />
              </ProtectedRoute>
            }
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </StoreProvider>
  );
};

export default App;
