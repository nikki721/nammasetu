import { useLanguage } from '../../../hooks/useLanguage';
import { Pencil } from 'lucide-react';
import type { ReactNode } from 'react';
import type { ReportDraft } from '../../../services/reportService';
import { useObjectUrl } from '../../../hooks/useObjectUrl';
import { categoryLabel } from '../../../utils';
import { categoryIcon } from '../../../utils/icons';
import { Card } from '../../ui/Card';

function Row({ label, step, onEdit, children }: { label: string; step: number; onEdit: (step: number) => void; children: ReactNode }) {
  const { translate } = useLanguage();
  return (
    <div className="flex items-start justify-between gap-3 py-3 first:pt-0 last:pb-0">
      <div className="min-w-0">
        <p className="text-caption font-semibold text-ink-soft">{label}</p>
        <div className="mt-0.5 break-words text-body">{children}</div>
      </div>
      <button
        type="button"
        onClick={() => onEdit(step)}
        className="inline-flex min-h-control shrink-0 items-center gap-1.5 rounded-control px-2 text-caption font-semibold text-forest-700 hover:bg-forest-50"
        aria-label={translate('Edit {label}', { label: label.toLowerCase() })}
      >
        <Pencil size={16} aria-hidden="true" /> {translate('Edit')}
      </button>
    </div>
  );
}

/** Read-only recap of the draft with an Edit shortcut for each part. */
export function ReviewSummary({ draft, onEdit }: { draft: ReportDraft; onEdit: (step: number) => void }) {
  const { translate } = useLanguage();
  const Icon = draft.category ? categoryIcon[draft.category] : null;
  const photoUrl = useObjectUrl(draft.photo?.blob);
  return (
    <Card className="divide-y divide-line">
      <Row label={translate('Category')} step={1} onEdit={onEdit}>
        <span className="inline-flex items-center gap-2 font-semibold">
          {Icon && <Icon size={20} aria-hidden="true" />}
          {draft.category && translate(categoryLabel[draft.category])}
        </span>
      </Row>
      <Row label={translate('Photo')} step={2} onEdit={onEdit}>
        {photoUrl && (
          <img
            src={photoUrl}
            alt={translate('The photo you are submitting')}
            className="mt-1 h-28 w-40 max-w-full rounded-control border border-line object-cover"
          />
        )}
      </Row>
      <Row label={translate('Location')} step={3} onEdit={onEdit}>
        <p className="font-semibold">{draft.locality.trim()}</p>
        <p className="text-ink-soft">{draft.landmark.trim()}</p>
        {draft.gps && (
          <p className="text-caption text-ink-soft">
            {translate('Device location')} · {draft.gps.lat.toFixed(5)}, {draft.gps.lng.toFixed(5)}
          </p>
        )}
      </Row>
      <Row label={translate('Description')} step={4} onEdit={onEdit}>
        {draft.description.trim() ? (
          <p className="whitespace-pre-wrap">{draft.description.trim()}</p>
        ) : (
          <p className="text-ink-soft">{translate('No description added')}</p>
        )}
      </Row>
    </Card>
  );
}
