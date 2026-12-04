import { useLanguage } from '../hooks/useLanguage';
import { CheckCircle2, FastForward, FileSearch, Home, Plus } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { AnalysisResultCard } from '../components/citizen/analysis/AnalysisResultCard';
import { AnalysisStages } from '../components/citizen/analysis/AnalysisStages';
import { Button, ButtonLink } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { CopyButton } from '../components/ui/CopyButton';
import { EmptyState } from '../components/ui/EmptyState';
import { useIssuePhoto } from '../hooks/useIssuePhoto';
import { useSession } from '../hooks/useSession';
import { buildStages, runAnalysis } from '../services/analysisService';
import { dataService } from '../services/dataService';
import type { CivicIssue } from '../types';
import { categoryLabel, severityMeta } from '../utils';

function ScanPhoto({ issue, scanning }: { issue: CivicIssue; scanning: boolean }) {
  const photo = useIssuePhoto(issue);
  if (photo.status !== 'ready') return null;
  return (
    <div className="relative h-44 w-full overflow-hidden rounded-card border border-line bg-surface">
      <img src={photo.url} alt={`Photo of ${issue.title}`} className="h-full w-full object-cover" />
      {scanning && (
        <>
          <div className="absolute inset-0 bg-ink/10" aria-hidden="true" />
          <div className="absolute left-0 right-0 h-1 animate-scan bg-forest-500 shadow-raised" aria-hidden="true" />
        </>
      )}
    </div>
  );
}

/**
 * /citizen/my-reports/:id/analysis. Shown right after a report is submitted.
 * The analysis is SIMULATED: it is computed and saved on the issue as soon as the page opens, and the
 * stages below only reveal it step by step. Opening the page later shows the finished result at once.
 */
export function CitizenReportAnalysis() {
  const { translate } = useLanguage();
  const { id = '' } = useParams();
  const { user } = useSession();
  const location = useLocation();
  const navigate = useNavigate();
  const fresh = useRef((location.state as { fresh?: boolean } | null)?.fresh === true);

  const initial = useMemo(() => dataService.issues.getById(id), [id]);
  const owned = !!initial && !!user && initial.reportedBy === user.id;
  const [issue, setIssue] = useState<CivicIssue | undefined>(owned ? initial : undefined);
  const [completed, setCompleted] = useState(0);
  const timer = useRef<number | undefined>(undefined);
  const stages = useMemo(
    () =>
      issue?.ai
        ? buildStages(
            issue,
            issue.ai,
            (c) => translate(categoryLabel[c]),
            (s) => translate(severityMeta[s].label),
            translate,
          )
        : [],
    [issue, translate],
  );
  const total = stages.length || 7;
  const done = issue?.ai !== undefined && completed >= total;

  useEffect(() => {
    if (!owned || !initial) return;
    const hadAnalysis = !!initial.ai;
    const updated = runAnalysis(id) ?? initial;
    setIssue(updated);
    if (!fresh.current && hadAnalysis) {
      setCompleted(7);
      return;
    }
    setCompleted(0);
    const ai = updated.ai;
    if (!ai) return;
    const durations = buildStages(
      updated,
      ai,
      (c) => categoryLabel[c],
      (s) => severityMeta[s].label,
    ).map((s) => s.durationMs);
    let step = 0;
    const tick = () => {
      timer.current = window.setTimeout(() => {
        step += 1;
        setCompleted(step);
        if (step < durations.length) tick();
      }, durations[step]);
    };
    tick();
    return () => window.clearTimeout(timer.current);
  }, [id, owned, initial]);

  // When finished: move focus to the heading, and forget the "fresh" state so a reload shows the result directly.
  useEffect(() => {
    if (!done) return;
    document.getElementById('analysis-title')?.focus({ preventScroll: true });
    window.scrollTo({ top: 0 });
    if (fresh.current) {
      fresh.current = false;
      navigate(location.pathname, { replace: true, state: null });
    }
  }, [done, navigate, location.pathname]);

  function skip() {
    window.clearTimeout(timer.current);
    setCompleted(total);
  }

  if (!owned || !issue) {
    return (
      <EmptyState
        icon={FileSearch}
        title={translate('Report not found')}
        message={translate('We could not find that report. It may belong to another account.')}
        action={<ButtonLink to="/citizen/my-reports">{translate('Go to My Reports')}</ButtonLink>}
      />
    );
  }

  const current = stages[Math.min(completed, stages.length - 1)];

  return (
    <div className="flex flex-col gap-5">
      <div className="flex items-start gap-3 rounded-card border border-done/30 bg-done-bg p-4">
        <CheckCircle2 size={28} className="mt-0.5 shrink-0 text-done" aria-hidden="true" />
        <div className="min-w-0 flex-1">
          <p className="text-body-lg font-semibold text-done-text">{translate('Report submitted')}</p>
          <p className="text-caption text-done-text">{translate('Thank you for helping improve your neighbourhood.')}</p>
          <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1">
            <p className="text-caption text-done-text">
              {translate('Report ID:')} <span className="break-all font-semibold">{issue.id}</span>
            </p>
            <CopyButton value={issue.id} label={translate('Copy ID')} copiedLabel={translate('ID copied')} />
          </div>
        </div>
      </div>

      <div>
        <h1 id="analysis-title" tabIndex={-1} className="text-title focus:outline-none">
          {done ? translate('Analysis complete') : translate('Analysing your report')}
        </h1>
        <p className="mt-1 text-ink-soft">
          {done ? translate('Here is what the analysis found.') : translate('This takes a few seconds. You can skip the animation.')}
        </p>
      </div>

      <ScanPhoto issue={issue} scanning={!done} />

      {/* Announces each stage to screen readers without repeating the whole list. */}
      <p className="sr-only" role="status" aria-live="polite">
        {done ? translate('Analysis complete.') : current ? `Step ${Math.min(completed + 1, total)} of ${total}: ${current.title}.` : ''}
      </p>

      <Card>
        <AnalysisStages stages={stages} completed={completed} />
        {!done && (
          <Button variant="ghost" size="sm" className="mt-4" icon={<FastForward size={16} aria-hidden="true" />} onClick={skip}>
            {translate('Skip animation')}
          </Button>
        )}
      </Card>

      {done && (
        <>
          <AnalysisResultCard issue={issue} />
          <div className="flex flex-col gap-3">
            <ButtonLink to={`/citizen/my-reports/${issue.id}`} size="lg" fullWidth icon={<FileSearch size={22} aria-hidden="true" />}>
              {translate('Open my report')}
            </ButtonLink>
            <ButtonLink to="/citizen/report" variant="secondary" size="lg" fullWidth icon={<Plus size={22} aria-hidden="true" />}>
              {translate('Report another issue')}
            </ButtonLink>
            <ButtonLink to="/citizen" variant="ghost" size="lg" fullWidth icon={<Home size={22} aria-hidden="true" />}>
              {translate('Back to Home')}
            </ButtonLink>
          </div>
        </>
      )}
    </div>
  );
}
