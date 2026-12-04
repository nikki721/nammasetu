import { MapPin } from 'lucide-react';
import { useMemo, useState } from 'react';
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
  const { locality, nearby } = useCitizenData();
  const [category, setCategory] = useState<'all' | IssueCategory>('all');

  const options = useMemo(() => [{ value: 'all', label: 'All types' }, ...Object.entries(categoryLabel).map(([value, label]) => ({ value, label }))], []);
  const shown = category === 'all' ? nearby : nearby.filter((n) => n.issue.category === category);

  return (
    <>
      <PageHeading title="Explore" subtitle={`Open problems within ${NEARBY_RADIUS_KM} km of ${locality.name}.`} />
      <div className="mb-4">
        <Select label="Show" options={options} value={category} onChange={(e) => setCategory(e.target.value as 'all' | IssueCategory)} />
      </div>
      {shown.length === 0 ? (
        <EmptyState icon={MapPin} title="Nothing to show" message="No open problems of this type near you right now." />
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
