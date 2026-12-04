import { Outlet } from 'react-router-dom';
import { MobileShell } from '../components/layout/MobileShell';

/** Mobile-first layout for workers: larger text and bigger tab bar for low digital literacy. */
export function WorkerLayout() {
  return (
    <MobileShell role="worker" size="lg" widthClass="max-w-xl">
      <Outlet />
    </MobileShell>
  );
}
