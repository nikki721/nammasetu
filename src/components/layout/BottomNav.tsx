import { useLanguage } from '../../hooks/useLanguage';
import { navigation } from '../../data/navigation';
import type { Role } from '../../types';
import { cn } from '../../utils';
import { NavItem } from './NavItem';

/** Fixed bottom tab bar for the mobile-first citizen and worker experiences. */
export function BottomNav({ role, size = 'md' }: { role: Role; size?: 'md' | 'lg' }) {
  const { t } = useLanguage();
  return (
    <nav
      aria-label={t(`role.${role}`)}
      className="fixed inset-x-0 bottom-0 z-20 border-t border-line bg-white shadow-raised pb-[env(safe-area-inset-bottom)]"
    >
      <ul className={cn('mx-auto flex max-w-2xl gap-1 px-2 py-1', size === 'lg' ? 'h-nav-lg' : 'h-nav')}>
        {navigation[role].map((item) => (
          <li key={item.labelKey} className="min-w-0 flex-1">
            <NavItem variant="tab" size={size} label={t(item.labelKey)} icon={item.icon} to={item.to} soonLabel={t('common.soon')} />
          </li>
        ))}
      </ul>
    </nav>
  );
}
