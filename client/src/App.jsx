import { Suspense, lazy } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import PublicLayout from './layouts/PublicLayout.jsx';
import AppLayout from './layouts/AppLayout.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import LoadingSpinner from './components/LoadingSpinner.jsx';

// Lazy-loaded pages for optimal performance
const LandingPage = lazy(() => import('./pages/Home/LandingPage.jsx'));
const LegalPage = lazy(() => import('./pages/Home/LegalPage.jsx'));
const LoginPage = lazy(() => import('./pages/Auth/LoginPage.jsx'));
const RegisterPage = lazy(() => import('./pages/Auth/RegisterPage.jsx'));
const ForgotPasswordPage = lazy(() => import('./pages/Auth/ForgotPasswordPage.jsx'));
const ResetPasswordPage = lazy(() => import('./pages/Auth/ResetPasswordPage.jsx'));
const DashboardPage = lazy(() => import('./pages/Dashboard/DashboardPage.jsx'));
const ReframingWizardPage = lazy(() => import('./pages/Reframing/ReframingWizardPage.jsx'));
const ThoughtJournalPage = lazy(() => import('./pages/ThoughtJournal/ThoughtJournalPage.jsx'));
const ThoughtDetailPage = lazy(() => import('./pages/ThoughtJournal/ThoughtDetailPage.jsx'));
const ThinkingTrapsPage = lazy(() => import('./pages/ThinkingTraps/ThinkingTrapsPage.jsx'));
const AnalyticsPage = lazy(() => import('./pages/Analytics/AnalyticsPage.jsx'));
const ProfilePage = lazy(() => import('./pages/Profile/ProfilePage.jsx'));

export const App = () => {
  return (
    <Suspense fallback={<LoadingSpinner fullScreen label="Loading SelfTalkShift..." />}>
      <Routes>
        {/* Public Pages */}
        <Route element={<PublicLayout />}>
          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/forgot-password" element={<ForgotPasswordPage />} />
          <Route path="/reset-password" element={<ResetPasswordPage />} />
          <Route path="/privacy" element={<LegalPage type="privacy" />} />
          <Route path="/terms" element={<LegalPage type="terms" />} />
          <Route path="/disclaimer" element={<LegalPage type="disclaimer" />} />
          <Route path="/contact" element={<LegalPage type="contact" />} />
          <Route
            path="/library"
            element={
              <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10">
                <ThinkingTrapsPage />
              </div>
            }
          />
        </Route>

        {/* Protected Workspace */}
        <Route
          element={
            <ProtectedRoute>
              <AppLayout />
            </ProtectedRoute>
          }
        >
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/reframe" element={<ReframingWizardPage />} />
          <Route path="/journal" element={<ThoughtJournalPage />} />
          <Route path="/journal/:id" element={<ThoughtDetailPage />} />
          <Route path="/thinking-traps" element={<ThinkingTrapsPage />} />
          <Route path="/analytics" element={<AnalyticsPage />} />
          <Route path="/profile" element={<ProfilePage />} />
        </Route>

        {/* Fallback */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Suspense>
  );
};

export default App;
