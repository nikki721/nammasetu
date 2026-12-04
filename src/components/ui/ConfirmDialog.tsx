import { AlertTriangle, HelpCircle } from 'lucide-react';
import { useId } from 'react';
import { useLanguage } from '../../hooks/useLanguage';
import { cn } from '../../utils';
import { Button } from './Button';
import { Dialog } from './Dialog';

interface ConfirmDialogProps {
  open: boolean;
  title: string;
  message: string;
  /** Defaults to the translated "Confirm". Prefer a specific verb, e.g. "Delete report". */
  confirmLabel?: string;
  cancelLabel?: string;
  /** danger: destructive action, red button. */
  tone?: 'default' | 'danger';
  loading?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

/** Asks the person to confirm an action. Cancel is first in focus order so a stray Enter is safe. */
export function ConfirmDialog({
  open,
  title,
  message,
  confirmLabel,
  cancelLabel,
  tone = 'default',
  loading,
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  const { t } = useLanguage();
  const titleId = useId();
  const messageId = useId();
  const danger = tone === 'danger';
  const Icon = danger ? AlertTriangle : HelpCircle;

  return (
    <Dialog open={open} onClose={onCancel} role="alertdialog" labelledBy={titleId} describedBy={messageId}>
      <div className="p-5">
        <div className="flex gap-3">
          <span
            className={cn(
              'flex h-10 w-10 shrink-0 items-center justify-center rounded-full',
              danger ? 'bg-critical-bg text-critical-text' : 'bg-forest-50 text-forest-600',
            )}
          >
            <Icon size={22} aria-hidden="true" />
          </span>
          <div>
            <h2 id={titleId} className="text-headline">
              {title}
            </h2>
            <p id={messageId} className="mt-1 text-ink-soft">
              {message}
            </p>
          </div>
        </div>
        <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Button variant="secondary" onClick={onCancel} className="sm:min-w-28">
            {cancelLabel ?? t('common.cancel')}
          </Button>
          <Button variant={danger ? 'danger' : 'primary'} onClick={onConfirm} loading={loading} className="sm:min-w-28">
            {confirmLabel ?? t('common.confirm')}
          </Button>
        </div>
      </div>
    </Dialog>
  );
}
