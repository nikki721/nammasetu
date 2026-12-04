import { ClipboardCheck, MapPin, StickyNote } from 'lucide-react';
import { useMemo } from 'react';
import { PageHeading } from '../components/layout/PageHeading';
import { Badge } from '../components/ui/Badge';
import { Card } from '../components/ui/Card';
import { EmptyState } from '../components/ui/EmptyState';
import { useSession } from '../hooks/useSession';
import { dataService } from '../services/dataService';
import { assignmentMeta } from '../utils';

export function WorkerDashboard() {
  const { user } = useSession();

  const tasks = useMemo(() => {
    const worker = dataService.workers.getAll().find((w) => w.userId === user?.id);
    if (!worker) return [];
    return dataService.assignments
      .getAll()
      .filter((a) => a.workerId === worker.id && a.status !== 'completed')
      .map((assignment) => ({ assignment, issue: dataService.issues.getById(assignment.issueId) }));
  }, [user?.id]);

  return (
    <>
      <PageHeading title="My tasks" subtitle={`${tasks.length} to do`} />
      {tasks.length === 0 ? (
        <EmptyState icon={ClipboardCheck} title="No tasks right now" message="New work will appear here when it is assigned to you." />
      ) : (
        <div className="flex flex-col gap-4">
          {tasks.map(({ assignment, issue }) => {
            const meta = assignmentMeta[assignment.status];
            return (
              <Card key={assignment.id} className="flex flex-col gap-3 !p-5">
                <Badge tone={meta.tone} className="self-start !text-body">
                  {meta.label}
                </Badge>
                <h2 className="text-headline">{issue?.title ?? 'Task'}</h2>
                {issue && (
                  <p className="flex items-start gap-2 text-ink-soft">
                    <MapPin className="mt-1 shrink-0" size={20} aria-hidden="true" /> {issue.location.address}
                  </p>
                )}
                {assignment.notes && (
                  <p className="flex items-start gap-2 text-ink-soft">
                    <StickyNote className="mt-1 shrink-0" size={20} aria-hidden="true" /> {assignment.notes}
                  </p>
                )}
              </Card>
            );
          })}
        </div>
      )}
      <Card className="mt-6 border-dashed bg-transparent text-base text-ink-soft">
        Placeholder dashboard. Navigation, starting work and completion photos come in later sessions.
      </Card>
    </>
  );
}
