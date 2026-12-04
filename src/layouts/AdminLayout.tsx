import { Menu, X } from 'lucide-react';
import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import { Logo } from '../components/layout/Logo';
import { SideNav } from '../components/layout/SideNav';
import { TopBar } from '../components/layout/TopBar';
import { Dialog } from '../components/ui/Dialog';
import { IconButton } from '../components/ui/IconButton';
import { useLanguage } from '../hooks/useLanguage';

/** Desktop: persistent sidebar. Mobile: menu button in the header opens the same navigation as a drawer. */
export function AdminLayout() {
  const { t } = useLanguage();
  const [menuOpen, setMenuOpen] = useState(false);
  const closeMenu = () => setMenuOpen(false);

  return (
    <div className="min-h-screen bg-paper">
      <TopBar
        widthClass="max-w-7xl"
        leading={<IconButton icon={Menu} label={t('nav.openMenu')} onClick={() => setMenuOpen(true)} className="-ml-2 lg:hidden" />}
      />

      <Dialog open={menuOpen} onClose={closeMenu} placement="left">
        <div className="flex h-full flex-col gap-4 p-4">
          <div className="flex items-center justify-between">
            <Logo />
            <IconButton icon={X} label={t('nav.closeMenu')} onClick={closeMenu} />
          </div>
          <SideNav role="admin" onNavigate={closeMenu} />
        </div>
      </Dialog>

      <div className="mx-auto flex min-h-[calc(100vh-4rem)] max-w-7xl">
        <aside className="hidden w-60 shrink-0 border-r border-line bg-white p-4 lg:block">
          <div className="sticky top-24">
            <SideNav role="admin" />
          </div>
        </aside>
        <main className="min-w-0 flex-1 px-4 py-6 md:px-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
