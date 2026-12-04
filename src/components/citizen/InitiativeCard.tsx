import { useLanguage } from '../../hooks/useLanguage';
import { Calendar, Check, MapPin, Users } from 'lucide-react';
import { useState } from 'react';
import { useSession } from '../../hooks/useSession';
import { dataService } from '../../services/dataService';
import type { Initiative } from '../../types';
import { formatEventDate } from '../../utils';
import { initiativeIcon } from '../../utils/icons';
import { Button } from '../ui/Button';
import { Card } from '../ui/Card';

/** A community event with a Join / Joined toggle. The choice is saved through dataService. */
export function InitiativeCard({ initiative }: { initiative: Initiative }) {
  const { translate, language } = useLanguage();
  const { user } = useSession();
  const [joined, setJoined] = useState(() => !!user && initiative.joinedUserIds.includes(user.id));
  const Icon = initiativeIcon[initiative.category];

  // `participants` never includes the demo citizen, so add them when joined.
  const others = initiative.joinedUserIds.filter((id) => id !== user?.id).length;
  const volunteers = initiative.participants + others + (joined ? 1 : 0);

  const toggle = () => {
    if (!user) return;
    const ids = initiative.joinedUserIds.filter((id) => id !== user.id);
    const next = joined ? ids : [...ids, user.id];
    dataService.initiatives.update(initiative.id, { joinedUserIds: next });
    setJoined(!joined);
  };

  return (
    <Card className="flex flex-col gap-3">
      <div className="flex gap-3">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-control bg-forest-50 text-forest-600">
          <Icon size={24} aria-hidden="true" />
        </span>
        <div className="min-w-0 flex-1">
          <h3 className="text-body font-semibold leading-snug">{initiative.title}</h3>
          <p className="mt-0.5 text-caption text-ink-soft">
            {translate('By')} {initiative.organiser}
          </p>
        </div>
      </div>
      <p className="text-caption text-ink-soft">{initiative.description}</p>
      <ul className="flex flex-col gap-1 text-caption text-ink-soft">
        <li className="flex items-center gap-1.5">
          <Calendar size={16} className="shrink-0" aria-hidden="true" /> {formatEventDate(initiative.date, language)}
        </li>
        <li className="flex items-center gap-1.5">
          <MapPin size={16} className="shrink-0" aria-hidden="true" /> {initiative.venue}
        </li>
        <li className="flex items-center gap-1.5">
          <Users size={16} className="shrink-0" aria-hidden="true" /> {volunteers} {translate('neighbours joining')}
        </li>
      </ul>
      <Button
        variant={joined ? 'secondary' : 'primary'}
        fullWidth
        aria-pressed={joined}
        icon={joined ? <Check size={20} aria-hidden="true" /> : undefined}
        onClick={toggle}
      >
        {joined ? translate('You are joining') : translate('Join')}
      </Button>
    </Card>
  );
}
