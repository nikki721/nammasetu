import { Navigate, Outlet } from 'react-router-dom';
import { useSession } from '../hooks/useSession';
import type { Role } from '../types';

/** Only lets the matching role through; everyone else returns to role selection. */
export function RoleGuard({ role }: { role: Role }) {
  const session = useSession();
  return session.role === role ? <Outlet /> : <Navigate to="/" replace />;
}
