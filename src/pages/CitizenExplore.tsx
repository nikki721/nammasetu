import { useLanguage } from '../hooks/useLanguage';
import { Button } from '../components/ui/Button';
import { useSession } from '../hooks/useSession';
import { dataService } from '../services/dataService';
import { MapPin, Bookmark, CircleCheck } from 'lucide-react';
import { useState } from 'react';
import { NearbyIssueCard } from '../components/citizen/NearbyIssueCard';
import { PageHeading } from '../components/layout/PageHeading';
import { EmptyState } from '../components/ui/EmptyState';
import { Select } from '../components/ui/Select';
import { NEARBY_RADIUS_KM } from '../data/localities';
import { useCitizenData } from '../hooks/useCitizenData';
import type { IssueCategory } from '../types';
import { categoryLabel } from '../utils';

/** Explore: open problems reported by neighbours, closest first, with a simple type filter. */
export function CitizenExplore() {
  const { t, translate } = useLanguage();
  const { user } = useSession();
  const [view, setView] = useState<'open' | 'fixed' | 'saved'>('open');
  const { locality, neighbourhood } = useCitizenData();
  const [category, setCategory] = useState<'all' | IssueCategory>('all');

  const options = [
    { value: 'all', label: translate('All types') },
    ...Object.entries(categoryLabel).map(([value, label]) => ({ value, label: translate(label) })),
  ];
  const saved = new Set(user ? dataService.savedNearby.get(user.id) : []);
  const matches = neighbourhood.filter(({ issue }) => category === 'all' || issue.category === category);
  const groups = {
    open: matches.filter(({ issue }) => issue.status !== 'resolved'),
    fixed: matches.filter(({ issue }) => issue.status === 'resolved')
      .sort((a, b) => b.issue.updatedAt.localeCompare(a.issue.updatedAt)),
    saved: matches.filter(({ issue }) => saved.has(issue.id))
      .sort((a, b) => b.issue.updatedAt.localeCompare(a.issue.updatedAt)),
  };
  const shown = groups[view];

  return (
    <>
      <PageHeading
        title={translate('Explore')}
        subtitle={translate('Reports from neighbours within {radius} km of {locality}.', { radius: NEARBY_RADIUS_KM, locality: locality.name })}
      />
      <div className="mb-4">
        <Select label={translate('Show')} options={options} value={category} onChange={(e) => setCategory(e.target.value as 'all' | IssueCategory)} />
      </div>
      <div className="mb-5 grid grid-cols-3 gap-2">
        {(['open', 'fixed', 'saved'] as const).map(key => {
          const Icon = { open: MapPin, fixed: CircleCheck, saved: Bookmark }[key];
          return (
            <Button key={key} size="sm" className="flex-col gap-1 py-3"
              aria-pressed={view === key} variant={view === key ? 'primary' : 'secondary'}
              onClick={() => setView(key)}>
              <span className="flex items-center gap-2 text-xl"><Icon size={18} />{groups[key].length}</span>
              {t(`explore.${key}`)}
            </Button>
          );
        })}
      </div>
      {shown.length === 0 ? (
        <EmptyState icon={MapPin} title={translate('Nothing to show')} message={translate(view === 'saved' && category === 'all' ? 'Save reports to track them here, even after repairs.' : 'No matching reports nearby.')} />
      ) : (
        <div className="flex flex-col gap-3">
          {shown.map(({ issue, distanceKm }) => (
            <NearbyIssueCard key={issue.id} issue={issue} distanceKm={distanceKm} />
          ))}
        </div>
      )}
    </>
  );
}
