import { Users } from 'lucide-react';
import { InitiativeCard } from '../components/citizen/InitiativeCard';
import { PageHeading } from '../components/layout/PageHeading';
import { EmptyState } from '../components/ui/EmptyState';
import { useCitizenData } from '../hooks/useCitizenData';

/** Community: neighbourhood initiatives citizens can join. */
export function CitizenCommunity() {
  const { initiatives, locality } = useCitizenData();
  return (
    <>
      <PageHeading title="Community" subtitle={`Join your neighbours to improve ${locality.name}.`} />
      {initiatives.length === 0 ? (
        <EmptyState icon={Users} title="No events yet" message="New community events will appear here." />
      ) : (
        <div className="flex flex-col gap-3">
          {initiatives.map((initiative) => (
            <InitiativeCard key={initiative.id} initiative={initiative} />
          ))}
        </div>
      )}
    </>
  );
}
