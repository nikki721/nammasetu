import type { ReactNode } from 'react';
import { useLocation } from 'react-router-dom';
import { SideNav } from './SideNav';
import type { Role } from '../../types';
import { BottomNav } from './BottomNav';
import { TopBar } from './TopBar';

interface MobileShellProps {
  role: Role;
  /** lg gives workers bigger tabs and base text. */
  size?: 'md' | 'lg';
  /** Content column width, also applied to the header. */
  widthClass?: string;
  children: ReactNode;
}

/** Mobile-first shell: sticky top bar, single content column, fixed bottom tab bar. */
export function MobileShell({ role, size = 'md', widthClass = 'max-w-2xl', children }: MobileShellProps) {
  const large = size === 'lg';
  const { pathname } = useLocation();
  const citizen = role === 'citizen';
  return (
    <div className={large ? 'min-h-screen bg-paper text-body-lg' : 'min-h-screen bg-paper'}>
      <TopBar widthClass={citizen ? 'max-w-7xl' : widthClass} />
      <div className={citizen ? 'mx-auto max-w-7xl md:grid md:grid-cols-[11rem_minmax(0,1fr)] lg:grid-cols-[13rem_minmax(0,1fr)]' : undefined}>
        {citizen && (
          <aside className="hidden border-r border-line px-3 pt-7 md:block">
            <div className="sticky top-24">
              <SideNav role="citizen" />
            </div>
          </aside>
        )}
        {/* Bottom padding clears the fixed tab bar and the device safe area. */}
        <main
          className={`mx-auto w-full min-w-0 px-4 pt-6 ${citizen ? 'max-w-5xl md:!pb-12 lg:px-8' : widthClass} ${
            large
              ? 'pb-[calc(theme(spacing.nav-lg)+env(safe-area-inset-bottom)+1.5rem)]'
              : 'pb-[calc(theme(spacing.nav)+env(safe-area-inset-bottom)+1.5rem)]'
          }`}
        >
          <div key={pathname} className="page-enter">
            {children}
          </div>
        </main>
      </div>
      <div className={citizen ? 'md:hidden' : undefined}>
        <BottomNav role={role} size={size} />
      </div>
    </div>
  );
}
