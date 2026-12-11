import { useLanguage } from '../../hooks/useLanguage';
import { navigation } from '../../data/navigation';
import type { TranslationKey } from '../../data/translations';
import type { Role } from '../../types';
import { NavItem } from './NavItem';

const adminSections: Partial<Record<TranslationKey, string>> = {
  'nav.issues': 'issue-register',
  'nav.departments': 'departments',
  'nav.workers': 'workers',
  'nav.assignments': 'assignments',
  'nav.analytics': 'analytics',
};

/** Vertical navigation list. Used as the desktop sidebar and inside the mobile drawer. */
export function SideNav({ role, onNavigate }: { role: Role; onNavigate?: () => void }) {
  const { t } = useLanguage();
  return (
    <nav aria-label={t(`role.${role}`)}>
      <ul className="flex flex-col gap-1">
        {navigation[role].map((item) => {
          const section = role === 'admin' ? adminSections[item.labelKey] : undefined;
          return (
            <li key={item.labelKey}>
              {section ? (
                <a
                  href={`#${section}`}
                  onClick={onNavigate}
                  className="flex min-h-control items-center gap-3 rounded-control px-3 font-medium text-ink-soft transition-colors hover:bg-surface hover:text-ink"
                >
                  <item.icon size={22} aria-hidden="true" />
                  {t(item.labelKey)}
                </a>
              ) : (
                <NavItem
                  variant="sidebar"
                  label={t(item.labelKey)}
                  icon={item.icon}
                  to={item.to}
                  soonLabel={t('common.soon')}
                  onNavigate={onNavigate}
                />
              )}
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
