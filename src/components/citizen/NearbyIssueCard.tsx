import { useLanguage } from '../../hooks/useLanguage';
import { MapPin } from 'lucide-react';
import type { CivicIssue } from '../../types';
import { categoryLabel, formatDistance, formatRelative } from '../../utils';
import { categoryIcon } from '../../utils/icons';
import { PriorityBadge, StatusBadge } from '../ui/Badge';
import { Card } from '../ui/Card';

/** Compact card for an issue reported by someone else nearby. */
export function NearbyIssueCard({ issue, distanceKm }: { issue: CivicIssue; distanceKm: number }) {
  const { translate, language } = useLanguage();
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
      </div>
    </Card>
  );
}
