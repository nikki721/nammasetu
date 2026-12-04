import { useLanguage } from '../hooks/useLanguage';
import { MapPin, Phone, UserRound } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { PageHeading } from '../components/layout/PageHeading';
import { Card } from '../components/ui/Card';
import { useCitizenData } from '../hooks/useCitizenData';
import { useSession } from '../hooks/useSession';
import { initials } from '../utils';

function Row({ icon: Icon, label, value }: { icon: LucideIcon; label: string; value: string }) {
  return (
    <div className="flex items-center gap-3 py-3">
      <Icon size={22} className="shrink-0 text-forest-600" aria-hidden="true" />
      <div className="min-w-0">
        <dt className="text-caption text-ink-soft">{label}</dt>
        <dd className="font-medium">{value}</dd>
      </div>
    </div>
  );
}

/** Profile: who the citizen is, where they are, and a summary of their reports. */
export function CitizenProfile() {
  const { translate, t } = useLanguage();
  const { user } = useSession();
  const { locality, counts } = useCitizenData();
  const name = user?.name ?? t('role.citizen');

  return (
    <>
      <PageHeading title={translate('Profile')} />
      <Card className="mb-4 flex items-center gap-4">
        <span aria-hidden="true" className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-forest-600 text-headline text-white">
          {initials(name)}
        </span>
        <div className="min-w-0">
          <p className="text-headline">{name}</p>
          <p className="text-caption text-ink-soft">
            {t('role.citizen')} · {translate('{submitted} reports, {resolved} resolved', counts)}
          </p>
        </div>
      </Card>
      <Card className="!py-1">
        <dl className="divide-y divide-line">
          <Row icon={UserRound} label={translate('Name')} value={name} />
          <Row icon={Phone} label={translate('Phone')} value={user?.phone ?? translate('Not added')} />
          <Row icon={MapPin} label={translate('Locality')} value={`${locality.name}, ${locality.ward}, ${locality.city}`} />
        </dl>
      </Card>
      <p className="mt-4 text-caption text-ink-soft">{translate('Demo profile with fictional details. Editing the profile comes later.')}</p>
    </>
  );
}
