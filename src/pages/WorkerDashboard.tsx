import { ClipboardCheck, HardHat, MapPin, StickyNote } from 'lucide-react';
import { useMemo } from 'react';
import { CompletionPhoto } from '../components/CompletionPhoto';
import { IssuePhoto } from '../components/IssuePhoto';
import { WorkerTaskActions } from '../components/WorkerTaskActions';
import { PageHeading } from '../components/layout/PageHeading';
import { Badge, PriorityBadge } from '../components/ui/Badge';
import { Card } from '../components/ui/Card';
import { EmptyState } from '../components/ui/EmptyState';
import { useDataVersion } from '../hooks/useDataVersion';
import { useLanguage } from '../hooks/useLanguage';
import { useSession } from '../hooks/useSession';
import { dataService } from '../services/dataService';
import { assignmentMeta } from '../utils';

export function WorkerDashboard({ completed = false }: { completed?: boolean }) {
  const { user } = useSession();
  const { translate } = useLanguage();
  const version = useDataVersion();

  const tasks = useMemo(() => {
    const worker = dataService.workers.getAll().find((w) => w.userId === user?.id);
    if (!worker) return [];
    return dataService.assignments
      .getAll()
      .filter((a) => a.workerId === worker.id && (a.status === 'completed') === completed)
      .sort((a, b) => (b.completedAt ?? b.assignedAt).localeCompare(a.completedAt ?? a.assignedAt))
      .map((assignment) => ({ assignment, issue: dataService.issues.getById(assignment.issueId) }));
  }, [completed, user?.id, version]);

  return (
    <>
      <div className="mb-5 flex items-start gap-4 rounded-dialog bg-forest-100 p-5 text-forest-800">
        <HardHat className="mt-1 shrink-0 text-forest-700" size={30} aria-hidden="true" />
        <PageHeading title={translate(completed ? 'Completed tasks' : 'My tasks')} subtitle={completed ? undefined : `${tasks.length} ${translate('to do')}`} />
      </div>
      {tasks.length === 0 ? (
        <EmptyState
          icon={ClipboardCheck}
          title={translate(completed ? 'No completed tasks' : 'No tasks right now')}
          message={translate(completed ? 'Your completed repairs will appear here.' : 'New work will appear here when it is assigned to you.')}
        />
      ) : (
        <div className="flex flex-col gap-4">
          {tasks.map(({ assignment, issue }) => {
            const meta = assignmentMeta[assignment.status];
            return (
              <Card key={assignment.id} className="flex flex-col gap-4 border-l-4 border-l-forest-600 !p-5">
                <Badge tone={meta.tone} className="self-start !text-body">
                  {translate(meta.label)}
                </Badge>
                {issue?.ai && <div className="flex flex-wrap items-center gap-2">
                  <PriorityBadge priority={issue.ai.severity} />
                  <span className="text-caption">{issue.ai.priorityScore !== undefined && `${issue.ai.priorityScore}/100 · `}{issue.ai.priorityToken}</span>
                </div>}
                {issue?.repairReview?.reason && <p className="text-critical-text">{issue.repairReview.reason}</p>}
                <h2 className="text-headline">{issue?.title ?? translate('Task')}</h2>
                {issue && (
                  <p className="flex items-start gap-2 text-ink-soft">
                    <MapPin className="mt-1 shrink-0" size={20} aria-hidden="true" /> {issue.location.address}
                  </p>
                )}
                {issue?.location.source === 'gps' && issue.location.accuracy !== undefined && (
                  <a
                    href={`https://www.openstreetmap.org/?mlat=${issue.location.lat}&mlon=${issue.location.lng}#map=18/${issue.location.lat}/${issue.location.lng}`}
                    target="_blank"
                    rel="noreferrer"
                    className="self-start text-forest-700 underline"
                  >
                    {translate('View device location on map')}
                  </a>
                )}
                {issue && !completed && <IssuePhoto issue={issue} />}
                {issue?.description && <p className="text-body-lg">{issue.description}</p>}
                {assignment.notes && (
                  <p className="flex items-start gap-2 text-ink-soft">
                    <StickyNote className="mt-1 shrink-0" size={20} aria-hidden="true" /> {assignment.notes}
                  </p>
                )}
                {issue && (completed || assignment.status === 'awaiting_verification'
                  ? <CompletionPhoto issue={issue} fallbackUrl={assignment.completionPhotoUrl} />
                  : <WorkerTaskActions assignment={assignment} />)}
              </Card>
            );
          })}
        </div>
      )}
    </>
  );
}
