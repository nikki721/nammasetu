import { useLanguage } from '../hooks/useLanguage';
import { MapPin } from 'lucide-react';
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
  const { translate } = useLanguage();
  const { locality, nearby } = useCitizenData();
  const [category, setCategory] = useState<'all' | IssueCategory>('all');

  const options = [
    { value: 'all', label: translate('All types') },
    ...Object.entries(categoryLabel).map(([value, label]) => ({ value, label: translate(label) })),
  ];
  const shown = category === 'all' ? nearby : nearby.filter((n) => n.issue.category === category);

  return (
    <>
      <PageHeading
        title={translate('Explore')}
        subtitle={translate('Open problems within {radius} km of {locality}.', { radius: NEARBY_RADIUS_KM, locality: locality.name })}
      />
      <div className="mb-4">
        <Select label={translate('Show')} options={options} value={category} onChange={(e) => setCategory(e.target.value as 'all' | IssueCategory)} />
      </div>
      {shown.length === 0 ? (
        <EmptyState icon={MapPin} title={translate('Nothing to show')} message={translate('No open problems of this type near you right now.')} />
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
