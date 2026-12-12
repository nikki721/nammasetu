import { useLanguage } from '../hooks/useLanguage';
import { ArrowLeft, Calendar, FileSearch, MapPin, Sparkles } from 'lucide-react';
import { useParams } from 'react-router-dom';
import { AnalysisResultCard } from '../components/citizen/analysis/AnalysisResultCard';
import { ProgressTimeline } from '../components/citizen/ProgressTimeline';
import { CompletionPhoto } from '../components/CompletionPhoto';
import { IssuePhoto } from '../components/IssuePhoto';
import { PageHeading } from '../components/layout/PageHeading';
import { SectionHeading } from '../components/layout/SectionHeading';
import { Badge, PriorityBadge, StatusBadge } from '../components/ui/Badge';
import { ButtonLink } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { CopyButton } from '../components/ui/CopyButton';
import { EmptyState } from '../components/ui/EmptyState';
import { useMyReport } from '../hooks/useMyReports';
import { categoryLabel, formatDate, formatDateTime, statusDescription } from '../utils';

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="py-3 first:pt-0 last:pb-0">
      <dt className="text-caption font-semibold text-ink-soft">{label}</dt>
      <dd className="mt-1 break-words text-body">{children}</dd>
    </div>
  );
}

/** /citizen/my-reports/:id: one of the citizen's own reports, read live from the shared data layer. */
export function CitizenReportDetail() {
  const { translate, language } = useLanguage();
  const { id = '' } = useParams();
  const report = useMyReport(id);

  if (!report) {
    return (
      <EmptyState
        icon={FileSearch}
        title={translate('Report not found')}
        message={translate('We could not find that report. It may belong to another account.')}
        action={<ButtonLink to="/citizen/my-reports">{translate('Go to My Reports')}</ButtonLink>}
      />
    );
  }
  const { issue, worker, department, departmentConfirmed, timeline } = report;
  const waiting = issue.status === 'reported' || issue.status === 'under_review';

  return (
    <>
      <ButtonLink to="/citizen/my-reports" variant="ghost" size="sm" icon={<ArrowLeft size={16} aria-hidden="true" />} className="mb-2 -ml-2">
        {translate('My Reports')}
      </ButtonLink>
      <PageHeading title={issue.title} subtitle={translate(categoryLabel[issue.category])} />

      <div className="flex flex-col gap-6">
        <section>
          <SectionHeading title={translate('Original photograph')} />
          <IssuePhoto issue={issue} variant="hero" placeholder />
        </section>

        <CompletionPhoto issue={issue} fallbackUrl={report.assignment?.completionPhotoUrl} />

        <section>
          <SectionHeading title={translate('Status')} />
          <Card>
            <dl className="divide-y divide-line">
              <Row label={translate('Current status')}>
                <div className="flex flex-wrap items-center gap-2">
                  <StatusBadge status={issue.status} className="text-body" />
                </div>
                <p className="mt-1 text-ink-soft">{translate(statusDescription[issue.status])}</p>
                <p className="mt-0.5 text-caption text-ink-faint">
                  {translate('Last updated')} {formatDateTime(issue.updatedAt, language)}
                </p>
              </Row>
              <Row label={translate('Priority')}>
                {issue.ai ? (
                  <p className="flex flex-wrap items-center gap-2">
                    <PriorityBadge priority={issue.ai.severity} className="text-body" />
                    {issue.ai.priorityScore !== undefined && <span className="font-semibold">{issue.ai.priorityScore} / 100</span>}
                  </p>
                ) : (
                  <Badge>{translate('Not analysed yet')}</Badge>
                )}
              </Row>
              <Row label={translate('Department')}>
                {department ? (
                  <>
                    <p className="font-semibold">{department.name}</p>
                    {!departmentConfirmed && (
                      <p className="text-caption text-ink-soft">{translate('Suggested by the analysis. An officer will confirm it.')}</p>
                    )}
                  </>
                ) : (
                  <span className="text-ink-soft">{translate('Not decided yet')}</span>
                )}
              </Row>
              <Row label={translate('Assigned worker')}>
                {worker ? (
                  <span className="font-semibold">{worker.name}</span>
                ) : (
                  <span className="text-ink-soft">{waiting ? translate('No worker assigned yet') : translate('No worker details recorded')}</span>
                )}
              </Row>
            </dl>
          </Card>
        </section>

        <section>
          <SectionHeading title={translate('Progress')} />
          <Card>
            <ProgressTimeline steps={timeline} />
          </Card>
        </section>

        <section>
          <SectionHeading title={translate('Issue information')} />
          <Card>
            <dl className="divide-y divide-line">
              <Row label={translate('Report ID')}>
                <div className="flex items-center justify-between gap-3">
                  <span className="break-all font-semibold">{issue.id}</span>
                  <CopyButton value={issue.id} />
                </div>
              </Row>
              <Row label={translate('Category')}>{translate(categoryLabel[issue.category])}</Row>
              <Row label={translate('Description')}>
                {issue.description ? (
                  <span className="whitespace-pre-wrap">{issue.description}</span>
                ) : (
                  <span className="text-ink-soft">{translate('No description added')}</span>
                )}
              </Row>
              <Row label={translate('Location')}>
                <p className="flex items-start gap-1.5">
                  <MapPin size={18} className="mt-0.5 shrink-0 text-ink-soft" aria-hidden="true" /> {issue.location.address}
                </p>
                <p className="mt-1 text-caption text-ink-soft">
                  {issue.location.ward}
                  {issue.location.lat !== undefined && issue.location.lng !== undefined && issue.location.accuracy !== undefined && `${issue.location.ward ? ' · ' : ''}${translate('Device location')} · ${issue.location.lat.toFixed(5)}, ${issue.location.lng.toFixed(5)}`}
                  {issue.location.source === 'manual' && ' · Typed by you'}
                </p>
              </Row>
              <Row label={translate('Submitted')}>
                <p className="flex items-center gap-1.5">
                  <Calendar size={18} className="shrink-0 text-ink-soft" aria-hidden="true" /> {formatDate(issue.createdAt, language)}
                </p>
              </Row>
            </dl>
          </Card>
        </section>

        <section>
          <SectionHeading title={translate('AI analysis')} />
          {issue.ai || issue.photoClassification ? (
            <>
              <AnalysisResultCard issue={issue} />
              {!issue.ai && <p>{translate('Photo needs officer review.')}</p>}
              <ButtonLink to={`/citizen/my-reports/${issue.id}/analysis`} variant="secondary">{translate('View photo workflow')}</ButtonLink>
            </>
          ) : (
            <EmptyState
              icon={Sparkles}
              title={translate('No analysis yet')}
              message={translate('Open the photo workflow to classify this report.')}
              action={
                <ButtonLink to={`/citizen/my-reports/${issue.id}/analysis`} state={{ fresh: true }}>
                  {translate('Run analysis')}
                </ButtonLink>
              }
            />
          )}
        </section>
      </div>
    </>
  );
}
