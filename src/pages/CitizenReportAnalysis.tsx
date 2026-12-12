import { FileSearch } from 'lucide-react';
import { useState } from 'react';
import { useParams } from 'react-router-dom';
import { AnalysisResultCard } from '../components/citizen/analysis/AnalysisResultCard';
import { AnalysisStages } from '../components/citizen/analysis/AnalysisStages';
import { IssuePhoto } from '../components/IssuePhoto';
import { Button, ButtonLink } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { EmptyState } from '../components/ui/EmptyState';
import { useLanguage } from '../hooks/useLanguage';
import { useMyReport } from '../hooks/useMyReports';
import { preciseLocation } from '../services/analysisService';
import { dataService } from '../services/dataService';
import { classifyReport } from '../services/photoWorkflow';
import type { CivicIssue } from '../types';
import { categoryLabel, severityMeta } from '../utils';

function Workflow({ issue }: { issue: CivicIssue }) {
  const { translate } = useLanguage();
  const [running, setRunning] = useState(false);
  const [completed, setCompleted] = useState(0);
  const [error, setError] = useState('');
  const result = issue.photoClassification;
  const hasPhoto = Boolean(issue.photoId || issue.photoUrl?.startsWith('data:image/'));
  const needsReview = result?.category === 'unclear' || result?.category === 'no_issue';
  const finding = result?.category === 'unclear' ? 'Unclear photo' : result?.category === 'no_issue'
    ? 'No visible civic issue' : result ? categoryLabel[result.category] : '';
  const stages = [
    { title: translate('Load saved photo'), activeText: translate('Reading the photo from this device…'), doneText: translate('Report photo loaded') },
    { title: translate('Classify with Gemini'), activeText: translate('Waiting for Gemini to inspect the photo…'),
      doneText: result ? translate(finding) + ' · ' + result.model : '' },
    ...(needsReview ? [] : [
      { title: translate('Location check'), doneText: preciseLocation(issue.location) ? translate('Device location') : translate('Address matching') },
      { title: translate('Duplicate check'), doneText: translate('{count} possible duplicates by address or distance.', { count: issue.ai?.duplicateIssueIds?.length ?? 0 }) },
      { title: translate('Severity'), doneText: issue.ai ? translate(severityMeta[issue.ai.severity].label) : '' },
      { title: translate('Priority score'), doneText: issue.ai ? `${issue.ai.priorityScore}/100 · ${issue.ai.priorityToken}` : '' },
      { title: translate('Suggested department'), doneText: dataService.departments.getById(issue.ai?.recommendedDepartmentId ?? '')?.name ?? '' },
    ].map(stage => ({ ...stage, activeText: translate('Saving the result…') }))),
  ];

  async function start() {
    if (running) return;
    setError('');
    setCompleted(0);
    setRunning(true);
    try {
      await classifyReport(issue, setCompleted);
    } catch (err) {
      setError(err instanceof Error && err.name === 'Error' ? err.message : 'Photo classification is unavailable. Try again.');
    } finally {
      setRunning(false);
    }
  }

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-5">
      <header>
        <p className="mb-1 break-all text-caption font-semibold text-forest-700">{translate('Report ID:')} {issue.id}</p>
        <h1 className="text-title">{translate('AI photo workflow')}</h1>
        <p className="mt-1 text-ink-soft">{issue.title}</p>
      </header>
      {hasPhoto && <IssuePhoto issue={issue} variant="hero" />}
      {(hasPhoto || result) && <Card>
        <AnalysisStages stages={stages} completed={result ? stages.length : completed} running={running && !result} />
        <p className="sr-only" role="status">{result ? translate('Analysis complete') : running ? stages[completed]?.activeText : ''}</p>
        {!result && <div className="mt-4 border-t border-line pt-4">
          <p className="mb-3 text-caption text-ink-soft">{translate('This sends the photo to Google Gemini. Google may use free-tier submissions to improve its products. Avoid photos with personal details. Your location and report text are excluded from the Gemini request.')}</p>
          {error && <p role="alert" className="mb-3 text-critical-text">{translate(error)}</p>}
          <Button onClick={start} loading={running}>{translate(error ? 'Try again' : 'Analyze photo')}</Button>
        </div>}
      </Card>}
      {!hasPhoto && !result && <p>{translate('This report has no saved photo to classify.')}</p>}
      {needsReview && result && <Card><h2 className="text-headline">{translate('Photo needs officer review.')}</h2><p className="mt-2">{result.observation}</p></Card>}
      <AnalysisResultCard issue={issue} />
      <div className="flex flex-wrap gap-3">
        <ButtonLink to={`/citizen/my-reports/${issue.id}`} variant="secondary">{translate('Open my report')}</ButtonLink>
        <ButtonLink to="/citizen/report" variant="ghost">{translate('Report another issue')}</ButtonLink>
      </div>
    </div>
  );
}

export function CitizenReportAnalysis() {
  const { id = '' } = useParams();
  const report = useMyReport(id);
  const { translate } = useLanguage();
  if (report) return <Workflow key={id} issue={report.issue} />;
  return <EmptyState icon={FileSearch} title={translate('Report not found')}
    message={translate('We could not find that report. It may belong to another account.')}
    action={<ButtonLink to="/citizen/my-reports">{translate('Go to My Reports')}</ButtonLink>} />;
}
