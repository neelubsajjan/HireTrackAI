import { lazy, Suspense } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { Loading } from './components/ui.jsx';
import { GuestRoute, ProtectedRoute } from './components/ProtectedRoute.jsx';

const AppLayout = lazy(() => import('./layouts/AppLayout.jsx'));
const AuthPage = lazy(() => import('./pages/AuthPage.jsx'));
const DashboardPage = lazy(() => import('./pages/DashboardPage.jsx'));
const ApplicationsPage = lazy(() => import('./pages/ApplicationsPage.jsx'));
const AnalyzerPage = lazy(() => import('./pages/AnalyzerPage.jsx'));
const InterviewPrepPage = lazy(() => import('./pages/InterviewPrepPage.jsx'));
const ProfilePage = lazy(() => import('./pages/ProfilePage.jsx'));

export default function App() {
  return <div className="min-h-screen bg-canvas text-ink"><Suspense fallback={<Loading />}>
    <Routes>
      <Route element={<GuestRoute />}>
        <Route path="/login" element={<AuthPage mode="login" />} />
        <Route path="/register" element={<AuthPage mode="register" />} />
      </Route>
      <Route element={<ProtectedRoute />}>
        <Route element={<AppLayout />}>
          <Route index element={<DashboardPage />} />
          <Route path="/applications" element={<ApplicationsPage />} />
          <Route path="/analyzer" element={<AnalyzerPage />} />
          <Route path="/interview-prep" element={<InterviewPrepPage />} />
          <Route path="/profile" element={<ProfilePage />} />
        </Route>
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  </Suspense></div>;
}
