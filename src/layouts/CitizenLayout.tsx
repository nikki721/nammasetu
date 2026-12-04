import { Outlet } from 'react-router-dom';
import { MobileShell } from '../components/layout/MobileShell';

/** Mobile-first single column with a bottom tab bar. */
export function CitizenLayout() {
  return (
    <MobileShell role="citizen" widthClass="max-w-2xl">
      <Outlet />
    </MobileShell>
  );
}
