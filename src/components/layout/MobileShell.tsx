import type { ReactNode } from 'react';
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
  return (
    <div className={large ? 'min-h-screen bg-paper text-body-lg' : 'min-h-screen bg-paper'}>
      <TopBar widthClass={widthClass} />
      {/* Bottom padding clears the fixed tab bar and the device safe area. */}
      <main
        className={`mx-auto px-4 pt-6 ${widthClass} ${
          large ? 'pb-[calc(theme(spacing.nav-lg)+env(safe-area-inset-bottom)+1.5rem)]' : 'pb-[calc(theme(spacing.nav)+env(safe-area-inset-bottom)+1.5rem)]'
        }`}
      >
        {children}
      </main>
      <BottomNav role={role} size={size} />
    </div>
  );
}
