import { useLanguage } from '../../hooks/useLanguage';
import { useState } from 'react';
import { useSession } from '../../hooks/useSession';
import { dataService } from '../../services/dataService';
import { buildTimeline } from '../../services/timeline';
import { Button } from '../ui/Button';
import { ProgressTimeline } from './ProgressTimeline';
import { Bookmark, ChevronDown, MapPin } from 'lucide-react';
import type { CivicIssue } from '../../types';
import { categoryLabel, formatDistance, formatRelative } from '../../utils';
import { categoryIcon } from '../../utils/icons';
import { PriorityBadge, StatusBadge } from '../ui/Badge';
import { Card } from '../ui/Card';

/** Compact card for an issue reported by someone else nearby. */
export function NearbyIssueCard({ issue, distanceKm }: { issue: CivicIssue; distanceKm: number }) {
  const { t, translate, language } = useLanguage();
  const { user } = useSession();
  const [expanded, setExpanded] = useState(false);
  const [failed, setFailed] = useState(false);
  const saved = !!user && dataService.savedNearby.get(user.id).includes(issue.id);
  const Icon = categoryIcon[issue.category];
  return (
    <Card className="flex gap-3">
      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-control bg-forest-50 text-forest-600">
        <Icon size={24} aria-hidden="true" />
      </span>
      <div className="min-w-0 flex-1">
        <h3 className="text-body font-semibold leading-snug">{issue.title}</h3>
        <p className="mt-0.5 flex items-start gap-1 text-caption text-ink-soft">
          <MapPin size={16} className="mt-0.5 shrink-0" aria-hidden="true" />
          <span>
            {issue.location.address} ·{' '}
            {language === 'kn'
              ? translate('{distance} away', { distance: formatDistance(distanceKm).replace(/ away$/, '') })
              : formatDistance(distanceKm)}
          </span>
        </p>
        <div className="mt-2 flex flex-wrap items-center gap-2">
          <StatusBadge status={issue.status} />
          {issue.ai && <PriorityBadge priority={issue.ai.severity} />}
        </div>
        <p className="mt-2 text-caption text-ink-soft">
          {translate(categoryLabel[issue.category])} · {translate('Reported')} {formatRelative(issue.createdAt, undefined, language)}
        </p>
        <div className="mt-3 flex flex-wrap gap-1">
          {user && (
            <Button size="sm" variant={saved ? 'primary' : 'secondary'} aria-pressed={saved}
              icon={<Bookmark size={16} fill={saved ? 'currentColor' : 'none'} />}
              onClick={() => setFailed(!dataService.savedNearby.toggle(user.id, issue.id))}>
              {t(saved ? 'explore.saved' : 'explore.save')}
            </Button>
          )}
          <Button size="sm" variant="ghost" aria-expanded={expanded} onClick={() => setExpanded(!expanded)}
            icon={<ChevronDown size={16} className={expanded ? 'rotate-180' : ''} />}>
            {t('explore.progress')}
          </Button>
        </div>
        {failed && <p role="alert">{translate('Could not update saved reports on this device.')}</p>}
        {expanded && (
          <div className="mt-3 border-t border-line pt-4">
            <ProgressTimeline steps={buildTimeline(issue).filter(step => step.key !== 'analysis').map(step => ({
              ...step,
              note: undefined,
              description: step.key === 'reported' ? 'A neighbour reported this issue.' : step.description,
            }))} />
          </div>
        )}
      </div>
    </Card>
  );
}
