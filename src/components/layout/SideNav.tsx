import { useLanguage } from '../../hooks/useLanguage';
import { navigation } from '../../data/navigation';
import type { Role } from '../../types';
import { NavItem } from './NavItem';

/** Vertical navigation list. Used as the desktop sidebar and inside the mobile drawer. */
export function SideNav({ role, onNavigate }: { role: Role; onNavigate?: () => void }) {
  const { t } = useLanguage();
  return (
    <nav aria-label={t(`role.${role}`)}>
      <ul className="flex flex-col gap-1">
        {navigation[role].map((item) => (
          <li key={item.labelKey}>
            <NavItem variant="sidebar" label={t(item.labelKey)} icon={item.icon} to={item.to} soonLabel={t('common.soon')} onNavigate={onNavigate} />
          </li>
        ))}
      </ul>
    </nav>
  );
}
