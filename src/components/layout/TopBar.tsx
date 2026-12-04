import { ArrowLeftRight } from 'lucide-react';
import type { ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import { useLanguage } from '../../hooks/useLanguage';
import { useSession } from '../../hooks/useSession';
import { Button } from '../ui/Button';
import { IconButton } from '../ui/IconButton';
import { LanguageSwitcher } from './LanguageSwitcher';
import { NotificationBell } from './NotificationBell';
import { Logo } from './Logo';

interface TopBarProps {
  /** Matches the width of the page content below it. */
  widthClass?: string;
  /** Slot before the logo, e.g. the admin menu button. */
  leading?: ReactNode;
}

/** Header shared by every role: logo, language switch, role label and the prototype "Switch role" control. */
export function TopBar({ widthClass = 'max-w-5xl', leading }: TopBarProps) {
  const { role, leave } = useSession();
  const { t } = useLanguage();
  const navigate = useNavigate();

  const switchRole = () => {
    leave();
    navigate('/');
  };

  return (
    <header className="sticky top-0 z-10 border-b border-line bg-white/95 backdrop-blur">
      <div className={`mx-auto flex h-header items-center justify-between gap-2 px-4 ${widthClass}`}>
        <div className="flex min-w-0 items-center gap-1">
          {leading}
          <Logo />
        </div>
        <div className="flex items-center gap-2">
          <LanguageSwitcher compact />
          {role === 'citizen' && <NotificationBell />}
          {role && <span className="hidden px-1 text-caption font-medium text-ink-soft md:inline">{t(`role.${role}`)}</span>}
          <Button
            variant="secondary"
            size="sm"
            icon={<ArrowLeftRight size={18} aria-hidden="true" />}
            onClick={switchRole}
            className="hidden sm:inline-flex"
          >
            {t('common.switchRole')}
          </Button>
          <IconButton icon={ArrowLeftRight} label={t('common.switchRole')} variant="secondary" size="sm" onClick={switchRole} className="sm:hidden" />
        </div>
      </div>
    </header>
  );
}
