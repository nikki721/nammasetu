import { AlertTriangle, CheckCircle2, ChevronDown, ClipboardList, Clock, Search } from 'lucide-react';
import { useState } from 'react';
import { AssignWorkerForm } from '../components/admin/AssignWorkerForm';
import { CompletionPhoto } from '../components/CompletionPhoto';
import { IssueCard } from '../components/IssueCard';
import { PageHeading } from '../components/layout/PageHeading';
import { Badge, PriorityBadge, StatusBadge } from '../components/ui/Badge';
import { Card } from '../components/ui/Card';
import { EmptyState } from '../components/ui/EmptyState';
import { Input } from '../components/ui/Input';
import { Select } from '../components/ui/Select';
import { StatCard } from '../components/ui/StatCard';
import { useDataVersion } from '../hooks/useDataVersion';
import { useLanguage } from '../hooks/useLanguage';
import { dataService } from '../services/dataService';
import type { IssueStatus } from '../types';
import { assignmentMeta, formatDate, statusMeta } from '../utils';

export function AdminDashboard() {
  const { t, translate, language } = useLanguage();
  useDataVersion();
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState('');
  const [department, setDepartment] = useState('');
  const issues = [...dataService.issues.getAll()].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  const departments = dataService.departments.getAll();
  const workers = dataService.workers.getAll();
  const assignments = dataService.assignments.getAll().sort((a, b) => b.assignedAt.localeCompare(a.assignedAt));
  const issueById = new Map(issues.map((issue) => [issue.id, issue]));
  const workerById = new Map(workers.map((worker) => [worker.id, worker]));
  const latestByIssue = new Map([...assignments].reverse().map((assignment) => [assignment.issueId, assignment]));
  const activeIssues = new Set(assignments.filter((assignment) => assignment.status !== 'completed').map((assignment) => assignment.issueId));
  const statuses = Object.keys(statusMeta) as IssueStatus[];
  const resolved = issues.filter((issue) => issue.status === 'resolved').length;
  const assessed = issues.filter((issue) => issue.ai).length;
  const critical = issues.filter((issue) => issue.ai?.severity === 'critical' && issue.status !== 'resolved').length;
  const search = query.trim().toLocaleLowerCase();
  const filtered = issues.filter(
    (issue) =>
      (!status || issue.status === status) &&
      (!department || (issue.departmentId ?? issue.ai?.recommendedDepartmentId) === department) &&
      [issue.id, issue.title, issue.location.address, issue.ai?.priorityToken].some((value) => value?.toLocaleLowerCase().includes(search)),
  );

  return (
    <div className="page-enter space-y-6">
      <PageHeading title={translate('Municipal operations')} subtitle={translate('Track civic reports and review how work is distributed.')} />
      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        <StatCard label={translate('Total issues')} value={issues.length} icon={ClipboardList} />
        <StatCard label={translate('Open issues')} value={issues.length - resolved} tone="pending" icon={Clock} />
        <StatCard label={translate('Critical')} value={critical} tone="critical" icon={AlertTriangle} />
        <StatCard label={translate('Resolved')} value={resolved} tone="done" icon={CheckCircle2} />
      </div>

      <Card className="grid gap-4 border-forest-200 bg-forest-50 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center">
        <div>
          <h2 className="text-body-lg font-semibold">{translate('AI report assessment')}</h2>
          <p className="mt-1 text-caption text-ink-soft">
            {translate('Expand a report to see its suggested department and token.')}
          </p>
        </div>
        <dl className="flex flex-wrap gap-x-5 gap-y-2 text-caption text-forest-800">
          <div>
            <dt>{translate('Assessed reports')}</dt>
            <dd className="text-headline tabular-nums">{assessed}</dd>
          </div>
          <div>
            <dt>{translate('Waiting for assessment')}</dt>
            <dd className="text-headline tabular-nums">{issues.length - assessed}</dd>
          </div>
        </dl>
      </Card>

      <Card id="issue-register" className="scroll-mt-24 !p-0">
        <div className="border-b border-line p-4 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-headline">{translate('Issue register')}</h2>
            <Badge>
              {filtered.length} / {issues.length} {translate('reports')}
            </Badge>
          </div>
          <div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-[2fr_1fr_1fr]">
            <Input
              label={translate('Search reports')}
              placeholder={translate('Report, location or token')}
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
            <Select
              label={translate('Status')}
              value={status}
              onChange={(event) => setStatus(event.target.value)}
              options={[
                { value: '', label: translate('All statuses') },
                ...statuses.map((value) => ({ value, label: translate(statusMeta[value].label) })),
              ]}
            />
            <Select
              label={translate('Department')}
              value={department}
              onChange={(event) => setDepartment(event.target.value)}
              options={[{ value: '', label: translate('All departments') }, ...departments.map(({ id, name }) => ({ value: id, label: name }))]}
            />
          </div>
        </div>
        {filtered.length === 0 ? (
          <div className="p-4">
            <EmptyState icon={Search} title={translate('No matching reports')} message={translate('Try a different search or change the filters.')} />
          </div>
        ) : (
          <ul className="divide-y divide-line">
            {filtered.map((issue) => {
              const assignment = latestByIssue.get(issue.id);
              const worker = assignment && workerById.get(assignment.workerId);
              const canAssign = !activeIssues.has(issue.id) && ['reported', 'under_review', 'assigned', 'in_progress'].includes(issue.status);
              return (
                <li key={issue.id}>
                  <details className="group">
                    <summary className="grid min-h-control cursor-pointer list-none gap-2 px-4 py-4 transition-colors hover:bg-forest-50 sm:px-5 xl:grid-cols-[minmax(0,1fr)_auto] xl:items-center">
                      <div className="min-w-0">
                        <p className="break-words font-semibold">{issue.title}</p>
                        <p className="mt-1 break-words text-caption text-ink-soft">
                          {issue.location.address} · {formatDate(issue.createdAt, language)}
                        </p>
                      </div>
                      <div className="flex flex-wrap items-center gap-2">
                        <StatusBadge status={issue.status} />
                        {issue.ai && <PriorityBadge priority={issue.ai.severity} />}
                        <ChevronDown
                          className="ml-auto shrink-0 text-ink-soft transition-transform group-open:rotate-180"
                          size={18}
                          aria-hidden="true"
                        />
                      </div>
                    </summary>
                    <div className="space-y-3 bg-paper px-4 pb-4 pt-2 sm:px-5">
                      <IssueCard issue={issue} showAI />
                      {worker && <p className="text-body">{translate('Assigned worker')} · <strong>{worker.name}</strong></p>}
                      <CompletionPhoto issue={issue} fallbackUrl={assignment?.completionPhotoUrl} />
                      {canAssign && <AssignWorkerForm issueId={issue.id} workers={workers} />}
                    </div>
                  </details>
                </li>
              );
            })}
          </ul>
        )}
      </Card>

      <Card id="assignments" className="scroll-mt-24">
        <h2 className="text-headline">{t('nav.assignments')}</h2>
        <a href="#issue-register" className="mt-1 inline-block text-caption font-semibold text-forest-700 underline">
          {translate('Open the issue register to assign a report')}
        </a>
        {assignments.length === 0 ? (
          <p className="mt-3 text-ink-soft">{translate('No assignments yet')}</p>
        ) : (
          <ul className="mt-2 divide-y divide-line">
            {assignments.map((assignment) => {
              const meta = assignmentMeta[assignment.status];
              return (
                <li key={assignment.id} className="flex flex-wrap items-center justify-between gap-2 py-3">
                  <div>
                    <p className="font-semibold">{issueById.get(assignment.issueId)?.title ?? assignment.issueId}</p>
                    <p className="text-caption text-ink-soft">
                      {workerById.get(assignment.workerId)?.name ?? translate('Worker')} · {formatDate(assignment.assignedAt, language)}
                    </p>
                  </div>
                  <Badge tone={meta.tone}>{translate(meta.label)}</Badge>
                </li>
              );
            })}
          </ul>
        )}
      </Card>

      <div className="grid gap-5 xl:grid-cols-2">
        <Card id="analytics" className="scroll-mt-24">
          <h2 className="text-headline">{translate('Reports by status')}</h2>
          <ul className="mt-4 space-y-3">
            {statuses.map((value) => {
              const count = issues.filter((issue) => issue.status === value).length;
              return (
                <li key={value}>
                  <div className="mb-1 flex justify-between gap-3 text-caption">
                    <span>{translate(statusMeta[value].label)}</span>
                    <span className="font-semibold tabular-nums">{count}</span>
                  </div>
                  <div aria-hidden="true" className="h-2 overflow-hidden rounded-full bg-surface">
                    <div
                      className="h-full rounded-full bg-forest-500 transition-[width] duration-300"
                      style={{ width: `${(count / Math.max(1, issues.length)) * 100}%` }}
                    />
                  </div>
                </li>
              );
            })}
          </ul>
        </Card>
        <Card id="departments" className="scroll-mt-24">
          <h2 className="text-headline">{t('nav.departments')}</h2>
          <ul className="mt-2 divide-y divide-line">
            {departments.map((entry) => (
              <li key={entry.id} className="py-3">
                <p className="font-semibold">{entry.name}</p>
                <p className="text-caption text-ink-soft">{entry.description}</p>
              </li>
            ))}
          </ul>
        </Card>
      </div>
      <Card id="workers" className="scroll-mt-24">
        <h2 className="text-headline">{t('nav.workers')}</h2>
        <ul className="mt-2 divide-y divide-line">
          {workers.map((worker) => (
            <li key={worker.id} className="flex flex-wrap items-center justify-between gap-2 py-3">
              <div>
                <p className="font-semibold">{worker.name}</p>
                <p className="text-caption text-ink-soft">{departments.find((entry) => entry.id === worker.departmentId)?.name}</p>
              </div>
              <Badge
                tone={worker.availability === 'available' ? 'done' : worker.availability === 'busy' ? 'pending' : 'neutral'}
                className="capitalize"
              >
                {translate(worker.availability)}
              </Badge>
            </li>
          ))}
        </ul>
      </Card>
    </div>
  );
}
