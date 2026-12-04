import { useLanguage } from '../hooks/useLanguage';
import { Camera, Inbox } from 'lucide-react';
import { useEffect, useRef } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { MyReportCard } from '../components/citizen/MyReportCard';
import { PageHeading } from '../components/layout/PageHeading';
import { ButtonLink } from '../components/ui/Button';
import { EmptyState } from '../components/ui/EmptyState';
import { reportFilters, type ReportFilterId } from '../data/reportFilters';
import { useMyReports } from '../hooks/useMyReports';
import { cn } from '../utils';

/**
 * /citizen/my-reports: the signed-in citizen's reports with status filters (?filter=pending|assigned|
 * in_progress|awaiting_verification|resolved). `?filter=active` (used by the Home counts) shows every
 * report that is not resolved. The list re-reads shared data, so admin and worker updates appear here.
 */
export function CitizenMyReports() {
  const { translate } = useLanguage();
  const reports = useMyReports();
  const [params] = useSearchParams();
  const raw = params.get('filter');
  const activeView = raw === 'active';
  const filter: ReportFilterId = reportFilters.some((f) => f.id === raw) ? (raw as ReportFilterId) : 'all';
  const activeTab = useRef<HTMLAnchorElement>(null);

  useEffect(() => {
    activeTab.current?.scrollIntoView({ inline: 'center', block: 'nearest' });
  }, [filter]);

  const def = reportFilters.find((f) => f.id === filter)!;
  const count = (statuses: string[] | null) => (statuses ? reports.filter((r) => statuses.includes(r.issue.status)).length : reports.length);
  const shown = activeView
    ? reports.filter((r) => r.issue.status !== 'resolved')
    : reports.filter((r) => !def.statuses || def.statuses.includes(r.issue.status));

  return (
    <>
      <PageHeading title={translate('My Reports')} subtitle={translate('Problems you have reported, and what is happening with them.')} />

      {reports.length > 0 && (
        <nav aria-label={translate('Filter reports by status')} className="-mx-4 mb-4 flex gap-2 overflow-x-auto px-4 pb-1">
          {reportFilters.map((f) => {
            const selected = !activeView && filter === f.id;
            return (
              <Link
                key={f.id}
                ref={selected ? activeTab : undefined}
                to={f.id === 'all' ? '/citizen/my-reports' : `/citizen/my-reports?filter=${f.id}`}
                replace
                aria-current={selected ? 'page' : undefined}
                className={cn(
                  'flex min-h-control shrink-0 items-center rounded-full border px-4 text-body font-semibold transition-colors',
                  selected ? 'border-forest-600 bg-forest-600 text-white' : 'border-line bg-white text-ink-soft hover:bg-surface',
                )}
              >
                {translate(f.label)} ({count(f.statuses)})
              </Link>
            );
          })}
        </nav>
      )}

      {activeView && (
        <p className="mb-4 rounded-control bg-surface p-3 text-body text-ink-soft">
          {translate('Showing reports that are not resolved yet.')}{' '}
          <Link to="/citizen/my-reports" replace className="font-semibold text-forest-700 underline">
            {translate('Show all')}
          </Link>
        </p>
      )}

      <p className="sr-only" role="status" aria-live="polite">
        {shown.length} {shown.length === 1 ? 'report' : translate('reports')} shown
      </p>

      {reports.length === 0 ? (
        <EmptyState
          icon={Inbox}
          title={translate('You have not reported anything yet')}
          message={translate('Spotted a pothole, broken streetlight or garbage pile? Report it in a few taps and follow its progress here.')}
          action={
            <ButtonLink to="/citizen/report" size="lg" icon={<Camera size={22} aria-hidden="true" />}>
              {translate('Report an Issue')}
            </ButtonLink>
          }
        />
      ) : shown.length === 0 ? (
        <EmptyState
          icon={Inbox}
          title={activeView ? translate('No active reports') : translate(def.emptyTitle)}
          message={activeView ? translate('All your reports have been resolved.') : translate(def.emptyMessage)}
          action={
            <ButtonLink to="/citizen/my-reports" variant="secondary">
              {translate('Show all reports')}
            </ButtonLink>
          }
        />
      ) : (
        <div className="flex flex-col gap-3">
          {shown.map((report) => (
            <MyReportCard key={report.issue.id} report={report} />
          ))}
        </div>
      )}
    </>
  );
}
