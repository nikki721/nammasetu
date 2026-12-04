import { AlertTriangle, CheckCircle2, ClipboardList, Clock } from 'lucide-react';
import { useMemo } from 'react';
import { IssueCard } from '../components/IssueCard';
import { PageHeading } from '../components/layout/PageHeading';
import { Card } from '../components/ui/Card';
import { StatCard } from '../components/ui/StatCard';
import { dataService } from '../services/dataService';

export function AdminDashboard() {
  const { issues, departments, workers } = useMemo(
    () => ({
      issues: [...dataService.issues.getAll()].sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
      departments: dataService.departments.getAll(),
      workers: dataService.workers.getAll(),
    }),
    [],
  );

  const resolved = issues.filter((i) => i.status === 'resolved').length;
  const critical = issues.filter((i) => i.ai?.severity === 'critical' && i.status !== 'resolved').length;

  return (
    <>
      <PageHeading title="Dashboard" subtitle="Overview of all reported civic issues." />
      <div className="mb-8 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard label="Total issues" value={issues.length} icon={ClipboardList} />
        <StatCard label="Pending" value={issues.length - resolved} tone="pending" icon={Clock} />
        <StatCard label="Critical" value={critical} tone="critical" icon={AlertTriangle} />
        <StatCard label="Resolved" value={resolved} tone="done" icon={CheckCircle2} />
      </div>

      <h2 className="mb-3 text-headline">Recent reports</h2>
      <div className="mb-8 grid gap-3 lg:grid-cols-2">
        {issues.map((issue) => (
          <IssueCard key={issue.id} issue={issue} showAI />
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <section>
          <h2 className="mb-3 text-headline">Departments</h2>
          <Card className="divide-y divide-line !p-0">
            {departments.map((d) => (
              <div key={d.id} className="px-4 py-3">
                <p className="font-medium">{d.name}</p>
                <p className="text-sm text-ink-soft">{d.description}</p>
              </div>
            ))}
          </Card>
        </section>
        <section>
          <h2 className="mb-3 text-headline">Workers</h2>
          <Card className="divide-y divide-line !p-0">
            {workers.map((w) => (
              <div key={w.id} className="flex items-center justify-between px-4 py-3">
                <div>
                  <p className="font-medium">{w.name}</p>
                  <p className="text-sm text-ink-soft">{departments.find((d) => d.id === w.departmentId)?.name}</p>
                </div>
                <span className="text-sm capitalize text-ink-soft">{w.availability}</span>
              </div>
            ))}
          </Card>
        </section>
      </div>

      <Card className="mt-8 border-dashed bg-transparent text-sm text-ink-soft">
        Placeholder dashboard. Review, assignment, department and worker management and analytics come in later sessions.
      </Card>
    </>
  );
}
