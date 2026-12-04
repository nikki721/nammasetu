import { useLanguage } from '../../hooks/useLanguage';
import { Calendar, ChevronRight, MapPin } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { ReportView } from '../../hooks/useMyReports';
import { categoryLabel, formatDate } from '../../utils';
import { categoryIcon } from '../../utils/icons';
import { IssuePhoto } from '../IssuePhoto';
import { Badge, PriorityBadge, StatusBadge } from '../ui/Badge';
import { Card } from '../ui/Card';

/** One report in the My Reports list. The whole card opens the detail page. */
export function MyReportCard({ report }: { report: ReportView }) {
  const { translate, language } = useLanguage();
  const { issue } = report;
  const Icon = categoryIcon[issue.category];
  return (
    <Link
      to={`/citizen/my-reports/${issue.id}`}
      aria-label={`Open report ${issue.id}: ${translate(categoryLabel[issue.category])}, ${issue.location.address}`}
      className="block rounded-card focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest-600"
    >
      <Card className="flex flex-col gap-3 transition-colors hover:bg-surface">
        <IssuePhoto issue={issue} placeholder />
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <h3 className="flex items-center gap-2 text-body-lg font-semibold leading-snug">
              <Icon size={20} className="shrink-0 text-forest-600" aria-hidden="true" /> {translate(categoryLabel[issue.category])}
            </h3>
            <p className="mt-0.5 break-all text-caption text-ink-soft">
              {translate('ID:')} {issue.id}
            </p>
          </div>
          <ChevronRight size={22} className="mt-0.5 shrink-0 text-ink-faint" aria-hidden="true" />
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <StatusBadge status={issue.status} />
          {issue.ai ? <PriorityBadge priority={issue.ai.severity} /> : <Badge>{translate('Priority pending')}</Badge>}
        </div>
        <div className="flex flex-col gap-1 text-sm text-ink-soft">
          <span className="inline-flex items-start gap-1.5">
            <MapPin size={16} className="mt-0.5 shrink-0" aria-hidden="true" /> {issue.location.address}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Calendar size={16} className="shrink-0" aria-hidden="true" /> {translate('Submitted')} {formatDate(issue.createdAt, language)}
          </span>
        </div>
      </Card>
    </Link>
  );
}
