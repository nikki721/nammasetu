import { ArrowLeft, HardHat, LayoutDashboard, MapPinned, type LucideIcon } from 'lucide-react';
import { room, changeRoom, inviteLink } from '../services/shared';
import { Button } from '../components/ui/Button';
import { CopyButton } from '../components/ui/CopyButton';
import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { LanguageSwitcher } from '../components/layout/LanguageSwitcher';
import { Logo } from '../components/layout/Logo';
import { RoleCard } from '../components/RoleCard';
import { Select } from '../components/ui/Select';
import { useLanguage } from '../hooks/useLanguage';
import { useSession } from '../hooks/useSession';
import { dataService } from '../services/dataService';
import type { Role } from '../types';
import { roleHome } from '../utils';

const roles: Array<{ role: Role; icon: LucideIcon; description: string }> = [
  { role: 'citizen', icon: MapPinned, description: 'Report problems in your neighbourhood, add photos and follow each report until it is fixed.' },
  { role: 'worker', icon: HardHat, description: 'See the jobs assigned to you, find the location, start work and mark it complete with a photo.' },
  {
    role: 'admin',
    icon: LayoutDashboard,
    description: 'Review incoming reports, assign workers, manage departments and track how fast issues get resolved.',
  },
];

/** Role selection (prototype only, not authentication). Each role signs in as a fictional demo identity. */
export function RoleSelection() {
  const { enterAs } = useSession();
  const { translate, t } = useLanguage();
  const navigate = useNavigate();

  const identities = useMemo(
    () => ({
      citizen: dataService.getDemoUser('citizen'),
      worker: dataService.getDemoUser('worker'),
      admin: dataService.getDemoUser('admin'),
    }),
    [],
  );

  const [workerId, setWorkerId] = useState(identities.worker?.id ?? '');
  const workers = dataService.workers.getAll().map((worker) => ({ value: worker.userId, label: worker.name }));

  const choose = (role: Role) => {
    enterAs(role, role === 'worker' ? workerId : undefined);
    navigate(roleHome[role]);
  };

  return (
    <div className="min-h-screen bg-paper">
      <header className="mx-auto flex h-header max-w-5xl items-center justify-between gap-2 px-4">
        <Logo />
        <LanguageSwitcher compact />
      </header>
      <main className="mx-auto max-w-5xl px-4 pb-16 pt-4 sm:pt-8">
        <Link to="/" className="inline-flex min-h-control items-center gap-1.5 text-body font-medium text-forest-700 hover:underline">
          <ArrowLeft size={18} aria-hidden="true" />
          {t('landing.backHome')}
        </Link>
        <div className="mt-2 max-w-2xl">
          <h1 className="text-title">{t('roles.heading')}</h1>
          <p className="mt-2 text-body-lg text-ink-soft">
            {translate('This is a demonstration. There is no sign-in: each role opens with a fictional demo identity so you can explore freely.')}
          </p>
        </div>
        <div className="mt-8 grid gap-4 md:grid-cols-3">
          {roles.map(({ role, icon, description }) => {
            const user = identities[role];
            return (
              <RoleCard
                key={role}
                icon={icon}
                title={role === 'worker' ? t('roles.title.worker') : t(`role.${role}`)}
                description={translate(description)}
                identityName={user?.name ?? 'Demo user'}
                identityDetail={user?.area}
                identityPicker={role === 'worker' && workers.length > 0 ? (
                  <Select label={translate('Worker identity')} value={workerId} options={workers} onChange={(event) => setWorkerId(event.target.value)} />
                ) : undefined}
                actionLabel={t(`roles.continue.${role}`)}
                onSelect={() => choose(role)}
              />
            );
          })}
        </div>
        <div className="mt-6 space-y-2 text-caption text-ink-soft">
          <p>{translate(room ? 'Shared demo. Anyone with this link can view photos and change reports in any role. Use sample data only.'
            : 'Demo data is stored only in this browser and can be reset at any time.')}</p>
          {room && <div className="flex flex-wrap items-center gap-2">
            <input readOnly value={inviteLink} aria-label={translate('Copy shared demo link')}
              className="min-w-0 max-w-full rounded-control border border-line p-2" onFocus={e => e.target.select()} />
            <CopyButton value={inviteLink} label={translate('Copy shared demo link')} />
          </div>}
          <Button size="sm" variant="ghost" onClick={() => changeRoom(!room)}>
            {translate(room ? 'Leave shared demo' : 'Start a new shared demo')}
          </Button>
        </div>
      </main>
    </div>
  );
}
