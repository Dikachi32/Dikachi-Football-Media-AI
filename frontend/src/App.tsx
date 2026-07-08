import { Suspense, lazy } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuthStore } from '@store/auth.store';
import DashboardLayout from '@layouts/DashboardLayout';
import AuthLayout from '@layouts/AuthLayout';
import PageLoader from '@components/ui/PageLoader';
import { useScrollRestoration } from '@hooks/useScrollRestoration';

const LoginPage          = lazy(() => import('@pages/auth/LoginPage'));
const RegisterPage       = lazy(() => import('@pages/auth/RegisterPage'));
const ForgotPasswordPage = lazy(() => import('@pages/auth/ForgotPasswordPage'));
const PublishingStudioPage = lazy(() => import('@pages/studios/PublishingStudioPage'));
const DashboardPage      = lazy(() => import('@pages/dashboard/DashboardPage'));
const ResearchPage       = lazy(() => import('@pages/research/ResearchPage'));
const MatchesPage        = lazy(() => import('@pages/matches/MatchesPage'));
const MatchDetailPage    = lazy(() => import('@pages/matches/MatchDetailPage'));
const TeamsPage          = lazy(() => import('@pages/teams/TeamsPage'));
const TeamDetailPage     = lazy(() => import('@pages/teams/TeamDetailPage'));
const PlayersPage        = lazy(() => import('@pages/players/PlayersPage'));
const PlayerDetailPage   = lazy(() => import('@pages/players/PlayerDetailPage'));
const CompetitionsPage   = lazy(() => import('@pages/competitions/CompetitionsPage'));
const ContentStudioPage  = lazy(() => import('@pages/studios/ContentStudioPage'));
const PosterStudioPage   = lazy(() => import('@pages/studios/PosterStudioPage'));
const VideoStudioPage    = lazy(() => import('@pages/studios/VideoStudioPage'));
const VoiceStudioPage    = lazy(() => import('@pages/studios/VoiceStudioPage'));
const MediaPackPage      = lazy(() => import('@pages/studios/MediaPackPage'));
const DownloadsPage      = lazy(() => import('@pages/downloads/DownloadsPage'));
const AnalyticsPage      = lazy(() => import('@pages/analytics/AnalyticsPage'));
const BillingPage        = lazy(() => import('@pages/billing/BillingPage'));
const SettingsPage       = lazy(() => import('@pages/settings/SettingsPage'));
const AdminPage          = lazy(() => import('@pages/admin/AdminPage'));
const NotFoundPage       = lazy(() => import('@pages/NotFoundPage'));

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  if (!isAuthenticated) return <Navigate to="/auth/login" replace />;
  return <>{children}</>;
}

function PublicRoute({ children }: { children: React.ReactNode }) {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  if (isAuthenticated) return <Navigate to="/dashboard" replace />;
  return <>{children}</>;
}

export default function App() {
  useScrollRestoration();

  return (
    <Suspense fallback={<PageLoader />}>
      <Routes>
        <Route path="/" element={<Navigate to="/auth/login" replace />} />

        {/* Public auth routes */}
        <Route element={<AuthLayout />}>
          <Route path="/auth/login"          element={<PublicRoute><LoginPage /></PublicRoute>} />
          <Route path="/auth/register"       element={<PublicRoute><RegisterPage /></PublicRoute>} />
          <Route path="/auth/forgot-password" element={<PublicRoute><ForgotPasswordPage /></PublicRoute>} />
        </Route>

        {/* Protected dashboard routes */}
        <Route element={<ProtectedRoute><DashboardLayout /></ProtectedRoute>}>
          <Route path="/dashboard"            element={<DashboardPage />} />
          <Route path="/research"             element={<ResearchPage />} />
          <Route path="/competitions"         element={<CompetitionsPage />} />
          <Route path="/matches"              element={<MatchesPage />} />
          <Route path="/matches/:id"          element={<MatchDetailPage />} />
          <Route path="/teams"                element={<TeamsPage />} />
          <Route path="/teams/:id"            element={<TeamDetailPage />} />
          <Route path="/players"              element={<PlayersPage />} />
          <Route path="/players/:id"          element={<PlayerDetailPage />} />
          <Route path="/studios/content"      element={<ContentStudioPage />} />
          <Route path="/studios/poster"       element={<PosterStudioPage />} />
          <Route path="/studios/video"        element={<VideoStudioPage />} />
          <Route path="/studios/voice"        element={<VoiceStudioPage />} />
          <Route path="/studios/media-pack"   element={<MediaPackPage />} />
          <Route path="/studios/publishing"   element={<PublishingStudioPage />} />
          <Route path="/downloads"            element={<DownloadsPage />} />
          <Route path="/analytics"            element={<AnalyticsPage />} />
          <Route path="/billing"              element={<BillingPage />} />
          <Route path="/settings"             element={<SettingsPage />} />
          <Route path="/admin"                element={<AdminPage />} />
        </Route>

        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </Suspense>
  );
}