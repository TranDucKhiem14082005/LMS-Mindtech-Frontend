import { Navigate, useLocation } from 'react-router-dom';
import { ErrorState, Loading } from '../components/states.jsx';
import { useAuth } from '../features/auth/hooks/auth-provider.jsx';
import { t } from '../i18n/i18n.js';
import { NoAccessPage } from '../pages/no-access-page.jsx';
import { homeOf } from '../utils/role-paths.js';

function useSessionGate() {
  const { status, user, error, refresh } = useAuth();
  if (status === 'loading') return { user, pending: <Loading label={t('Đang mở MindTech LMS...')} /> };
  if (status === 'error') return { user, pending: <ErrorState error={error} onRetry={refresh} /> };
  return { user, pending: null };
}

export function RequireRole({ role, children }) {
  const location = useLocation();
  const { endReason } = useAuth();
  const { user, pending } = useSessionGate();
  if (pending) return pending;
  if (!user) {
    const state = endReason === 'logout' ? null : { from: location.pathname + location.search };
    return <Navigate to="/login" replace state={state} />;
  }
  if (user.role !== role) return <NoAccessPage />;
  return children;
}

export function HomeRedirect() {
  const { user, pending } = useSessionGate();
  if (pending) return pending;
  return <Navigate to={user ? homeOf(user.role) : '/login'} replace />;
}
