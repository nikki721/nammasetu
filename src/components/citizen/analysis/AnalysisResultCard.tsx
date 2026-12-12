import { useLanguage } from '../../../hooks/useLanguage';
import { Info } from 'lucide-react';
import type { ReactNode } from 'react';
import { confidenceLabel } from '../../../services/analysisService';
import { dataService } from '../../../services/dataService';
import type { CivicIssue } from '../../../types';
import { categoryLabel, severityMeta } from '../../../utils';
import { categoryIcon } from '../../../utils/icons';
import { Badge, PriorityBadge } from '../../ui/Badge';
import { Card } from '../../ui/Card';
import { CopyButton } from '../../ui/CopyButton';
import { ProgressBar } from '../../ui/ProgressBar';

function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="py-3 first:pt-0 last:pb-0">
      <dt className="text-caption font-semibold text-ink-soft">{label}</dt>
      <dd className="mt-1">{children}</dd>
    </div>
  );
}

/** Final analysis for an issue. Fields that older (seed) analyses do not have are simply left out. */
export function AnalysisResultCard({ issue }: { issue: CivicIssue }) {
  const { translate } = useLanguage();
  const ai = issue.ai;
  if (!ai) return null;
  const detected = ai.detectedCategory ?? issue.category;
  const Icon = categoryIcon[detected];
  const dups = ai.duplicateIssueIds;
  const department = ai.recommendedDepartmentId ? dataService.departments.getById(ai.recommendedDepartmentId) : undefined;

  return (
    <Card className="flex flex-col gap-4">
      <h2 className="text-headline">{translate('Analysis result')}</h2>
      <dl className="divide-y divide-line">
        <Row label={translate('Detected category')}>
          <p className="flex items-center gap-2 text-body-lg font-semibold">
            <Icon size={22} aria-hidden="true" className="text-forest-600" /> {translate(categoryLabel[detected])}
          </p>
          {detected !== issue.category && (
            <p className="mt-1 text-caption text-ink-soft">
              {translate('You chose “{category}”. Your choice is kept on the report.', { category: translate(categoryLabel[issue.category]) })}
            </p>
          )}
          {ai.damageType && <p className="mt-0.5 text-body text-ink-soft">{ai.damageType}</p>}
        </Row>

        <Row label={translate('Severity')}>
          <Badge tone={severityMeta[ai.severity].tone} className="text-body">
            {translate(severityMeta[ai.severity].label)}
          </Badge>
        </Row>

        {ai.confidence !== undefined && (
          <Row label={translate('Confidence score')}>
            <p className="text-body-lg font-semibold">{ai.confidence}%</p>
            <ProgressBar value={ai.confidence} label={translate('Confidence score {score} percent', { score: ai.confidence })} className="my-1.5" />
            <p className="text-caption text-ink-soft">{translate(confidenceLabel(ai.confidence))}</p>
          </Row>
        )}

        {ai.priorityScore !== undefined && (
          <Row label={translate('Priority score')}>
            <p className="flex flex-wrap items-center gap-2 text-body-lg font-semibold">
              {ai.priorityScore} <span className="text-body font-normal text-ink-soft">{translate('out of 100')}</span>{' '}
              <PriorityBadge priority={ai.severity} />
            </p>
            {ai.scoreFactors && <p className="text-caption text-ink-soft">
              {translate('Category')} {ai.scoreFactors.category} · {translate('Description')} {ai.scoreFactors.description} · {translate('Sensitive location')} {ai.scoreFactors.sensitivePlace} · {translate('Similar reports')} {ai.scoreFactors.nearbyReports}
            </p>}
            <ProgressBar value={ai.priorityScore} label={translate('Priority score {score} / 100', { score: ai.priorityScore })} className="mt-1.5" />
          </Row>
        )}

        {dups && (
          <Row label={translate('Duplicate check')}>
            <p className="text-body">
              {dups.length
                ? translate('{count} possible duplicates by address or distance.', { count: dups.length })
                : translate('No matching reports found.')}
            </p>
          </Row>
        )}

        {department && (
          <Row label={translate('Suggested department')}>
            <p className="text-body font-semibold">{department.name}</p>
          </Row>
        )}

        <Row label={translate('Issue token')}>
          <div className="flex items-center justify-between gap-3">
            <p className="break-all text-headline tracking-wide">{ai.priorityToken}</p>
            <CopyButton value={ai.priorityToken} />
          </div>
        </Row>

        <Row label={translate('Summary')}>
          <p className="text-body">{ai.summary}</p>
        </Row>
      </dl>
      <p className="flex items-start gap-2 rounded-control bg-surface p-3 text-caption text-ink-soft">
        <Info size={16} className="mt-0.5 shrink-0" aria-hidden="true" />
        {issue.photoClassification
          ? translate('Gemini classified the photo. NammaSetu calculated priority and suggested a department.')
          : translate('Sample or rule-based analysis from the prototype.')}
      </p>
    </Card>
  );
}
