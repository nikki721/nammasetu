import { useLanguage } from '../../hooks/useLanguage';
import { FlaskConical } from 'lucide-react';
import { useState } from 'react';
import { useMyReports } from '../../hooks/useMyReports';
import { advanceReport, nextStepLabel } from '../../services/demoActions';
import { categoryLabel } from '../../utils';
import { Button } from '../ui/Button';

/** Prototype-only panel: pretend an officer or worker acted on one of your reports, to see notifications arrive. */
export function DemoControls() {
  const { translate } = useLanguage();
  const reports = useMyReports();
  const [chosen, setChosen] = useState('');
  const report = reports.find((r) => r.issue.id === chosen) ?? reports[0];
  if (!report) return null;

  return (
    <details className="rounded-card border border-dashed border-line bg-white p-4">
      <summary className="flex cursor-pointer items-center gap-2 text-body font-semibold">
        <FlaskConical size={18} aria-hidden="true" /> {translate('Prototype demo: simulate an update')}
      </summary>
      <div className="mt-3 flex flex-col gap-3">
        <p className="text-caption text-ink-soft">
          {translate('Try the next step on a demo report. Its status, timeline and notifications will update.')}
        </p>
        <label className="flex flex-col gap-1 text-caption font-semibold text-ink-soft">
          {translate('Report')}
          <select
            value={report.issue.id}
            onChange={(e) => setChosen(e.target.value)}
            className="min-h-control rounded-control border border-line bg-white px-3 text-body font-normal text-ink"
          >
            {reports.map((r) => (
              <option key={r.issue.id} value={r.issue.id}>
                {translate(categoryLabel[r.issue.category])} · {r.issue.id}
              </option>
            ))}
          </select>
        </label>
        <Button variant="secondary" size="lg" fullWidth onClick={() => advanceReport(report.issue.id)}>
          {translate('Simulate:')} {translate(nextStepLabel(report.issue))}
        </Button>
      </div>
    </details>
  );
}
