import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext.jsx';
import { ToastProvider } from './context/ToastContext.jsx';
import { ToastContainer } from './components/ToastContainer.jsx';
import { ProtectedRoute } from './components/ProtectedRoute.jsx';
import { LoginPage } from './pages/LoginPage.jsx';
import { DashboardPage } from './pages/DashboardPage.jsx';
import { LeadsPage } from './pages/LeadsPage.jsx';
import { LeadDetailsPage } from './pages/LeadDetailsPage.jsx';
import { AddLeadPage } from './pages/AddLeadPage.jsx';
import { EditLeadPage } from './pages/EditLeadPage.jsx';
import { FollowUpsPage } from './pages/FollowUpsPage.jsx';
import { SettingsPage } from './pages/SettingsPage.jsx';
import { ContactPage } from './pages/ContactPage.jsx';
import { NotFoundPage } from './pages/NotFoundPage.jsx';

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <ToastProvider>
          <Routes>
            <Route path="/" element={<Navigate to="/dashboard" replace />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/contact" element={<ContactPage />} />

            <Route
              path="/dashboard"
              element={
                <ProtectedRoute>
                  <DashboardPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/leads"
              element={
                <ProtectedRoute>
                  <LeadsPage presetStatus="" pageTitle="All Leads" />
                </ProtectedRoute>
              }
            />
            <Route
              path="/leads/new-status"
              element={
                <ProtectedRoute>
                  <LeadsPage presetStatus="NEW" pageTitle="New Leads" />
                </ProtectedRoute>
              }
            />
            <Route
              path="/leads/contacted"
              element={
                <ProtectedRoute>
                  <LeadsPage presetStatus="CONTACTED" pageTitle="Contacted Leads" />
                </ProtectedRoute>
              }
            />
            <Route
              path="/leads/converted"
              element={
                <ProtectedRoute>
                  <LeadsPage presetStatus="CONVERTED" pageTitle="Converted Leads" />
                </ProtectedRoute>
              }
            />
            <Route
              path="/leads/new"
              element={
                <ProtectedRoute>
                  <AddLeadPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/leads/:id"
              element={
                <ProtectedRoute>
                  <LeadDetailsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/leads/:id/edit"
              element={
                <ProtectedRoute>
                  <EditLeadPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/follow-ups"
              element={
                <ProtectedRoute>
                  <FollowUpsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/settings"
              element={
                <ProtectedRoute>
                  <SettingsPage />
                </ProtectedRoute>
              }
            />
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
          <ToastContainer />
        </ToastProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
