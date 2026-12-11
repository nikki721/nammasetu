import { useLanguage } from '../hooks/useLanguage';
import { Calendar, MapPin } from 'lucide-react';
import { dataService } from '../services/dataService';
import type { CivicIssue } from '../types';
import { categoryLabel, formatDate } from '../utils';
import { IssuePhoto } from './IssuePhoto';
import { PriorityBadge, StatusBadge } from './ui/Badge';
import { Card } from './ui/Card';

/** Reusable summary of a civic issue. `showAI` adds the AI recommendation (admin view). */
export function IssueCard({ issue, showAI = false }: { issue: CivicIssue; showAI?: boolean }) {
  const { translate, language } = useLanguage();
  const recommended = issue.ai ? dataService.departments.getById(issue.ai.recommendedDepartmentId) : undefined;

  return (
    <Card className="flex flex-col gap-3">
      <IssuePhoto issue={issue} />
      <div className="flex flex-wrap items-center gap-2">
        <StatusBadge status={issue.status} />
        {issue.ai && <PriorityBadge priority={issue.ai.severity} />}
      </div>
      <div>
        <h3 className="text-body-lg font-semibold leading-snug">{issue.title}</h3>
        <p className="mt-0.5 text-caption text-ink-soft">{translate(categoryLabel[issue.category])}</p>
      </div>
      <div className="flex flex-col gap-1 text-caption text-ink-soft">
        <span className="inline-flex items-center gap-1.5">
          <MapPin size={16} aria-hidden="true" /> {issue.location.address}
        </span>
        <span className="inline-flex items-center gap-1.5">
          <Calendar size={16} aria-hidden="true" /> {translate('Reported')} {formatDate(issue.createdAt, language)}
        </span>
        <span className="break-all">
          {translate('Report ID:')} {issue.id}
        </span>
      </div>
      {showAI && issue.description && <p className="whitespace-pre-wrap">{issue.description}</p>}
      {showAI && issue.photoClassification && !issue.ai && <p>{translate('Photo needs officer review.')} {issue.photoClassification.observation}</p>}
      {showAI && issue.ai && (
        <div className="rounded-lg bg-surface p-3 text-caption">
          <p className="font-medium">
            {translate('AI suggests:')} {recommended?.name ?? 'Unassigned'}
          </p>
          <p className="mt-0.5 text-ink-soft">
            {translate('Token')} {issue.ai.priorityToken}. {issue.ai.summary}
          </p>
        </div>
      )}
    </Card>
  );
}
