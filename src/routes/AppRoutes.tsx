import { lazy, Suspense } from 'react';
import { Navigate, Route, Routes, useLocation, useParams } from 'react-router-dom';
import { AdminLayout } from '../layouts/AdminLayout';
import { CitizenLayout } from '../layouts/CitizenLayout';
import { WorkerLayout } from '../layouts/WorkerLayout';
import { AdminDashboard } from '../pages/AdminDashboard';
import { CitizenCommunity } from '../pages/CitizenCommunity';
import { CitizenDashboard } from '../pages/CitizenDashboard';
import { CitizenExplore } from '../pages/CitizenExplore';
import { CitizenProfile } from '../pages/CitizenProfile';
import { CitizenReport } from '../pages/CitizenReport';
import { CitizenReportAnalysis } from '../pages/CitizenReportAnalysis';
import { CitizenReportDetail } from '../pages/CitizenReportDetail';
import { CitizenNotifications } from '../pages/CitizenNotifications';
import { CitizenMyReports } from '../pages/CitizenMyReports';
import { DesignSystem } from '../pages/DesignSystem';
import { Landing } from '../pages/Landing';
import { RoleSelection } from '../pages/RoleSelection';
import { WorkerDashboard } from '../pages/WorkerDashboard';
import { LoadingState } from '../components/ui/LoadingState';
import { RoleGuard } from './RoleGuard';

const ProductDemo = lazy(() => import('../pages/ProductDemo').then((module) => ({ default: module.ProductDemo })));

/** /citizen/reports[/:id[/analysis]] became /citizen/my-reports[...]. Keeps query string and router state. */
function LegacyReportsRedirect({ analysis = false }: { analysis?: boolean }) {
  const { id } = useParams();
  const { search, state } = useLocation();
  return <Navigate to={`/citizen/my-reports${id ? `/${id}` : ''}${analysis ? '/analysis' : ''}${search}`} state={state} replace />;
}

/** Add new routes here. Every route a user can reach must also be linked from somewhere. */
export function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route
        path="/demo"
        element={
          <Suspense fallback={<LoadingState fullPage />}>
            <ProductDemo />
          </Suspense>
        }
      />
      <Route path="/get-started" element={<RoleSelection />} />
      <Route path="/design-system" element={<DesignSystem />} />
      <Route element={<RoleGuard role="citizen" />}>
        <Route element={<CitizenLayout />}>
          <Route path="/citizen" element={<CitizenDashboard />} />
          <Route path="/citizen/explore" element={<CitizenExplore />} />
          <Route path="/citizen/notifications" element={<CitizenNotifications />} />
          <Route path="/citizen/my-reports" element={<CitizenMyReports />} />
          <Route path="/citizen/my-reports/:id" element={<CitizenReportDetail />} />
          <Route path="/citizen/my-reports/:id/analysis" element={<CitizenReportAnalysis />} />
          {/* Old addresses (sessions 1 to 7) keep working. */}
          <Route path="/citizen/reports" element={<LegacyReportsRedirect />} />
          <Route path="/citizen/reports/:id" element={<LegacyReportsRedirect />} />
          <Route path="/citizen/reports/:id/analysis" element={<LegacyReportsRedirect analysis />} />
          <Route path="/citizen/community" element={<CitizenCommunity />} />
          <Route path="/citizen/profile" element={<CitizenProfile />} />
          <Route path="/citizen/report" element={<CitizenReport />} />
        </Route>
      </Route>
      <Route element={<RoleGuard role="worker" />}>
        <Route element={<WorkerLayout />}>
          <Route path="/worker" element={<WorkerDashboard />} />
          <Route path="/worker/completed" element={<WorkerDashboard completed />} />
        </Route>
      </Route>
      <Route element={<RoleGuard role="admin" />}>
        <Route element={<AdminLayout />}>
          <Route path="/admin" element={<AdminDashboard />} />
        </Route>
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
