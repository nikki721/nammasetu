import { useEffect, useRef, type ReactNode } from 'react';
import { cn } from '../../utils';

interface DialogProps {
  open: boolean;
  onClose: () => void;
  /** center: modal dialog · left: slide-over panel (mobile navigation). */
  placement?: 'center' | 'left';
  role?: 'dialog' | 'alertdialog';
  labelledBy?: string;
  describedBy?: string;
  children: ReactNode;
}

const placements = {
  center: 'm-auto w-[calc(100%-2rem)] max-w-md rounded-dialog bg-white shadow-dialog',
  left: 'fixed inset-y-0 left-0 m-0 h-full max-h-none w-72 max-w-[85vw] rounded-r-dialog bg-paper shadow-dialog',
};

/**
 * Accessible modal built on the native <dialog> element, which gives focus trapping,
 * Escape-to-close and a backdrop for free. Controlled through `open` / `onClose`.
 */
export function Dialog({ open, onClose, placement = 'center', role = 'dialog', labelledBy, describedBy, children }: DialogProps) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (open && !el.open) el.showModal();
    if (!open && el.open) el.close();
  }, [open]);

  // Stop the page behind the dialog from scrolling.
  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = previous;
    };
  }, [open]);

  return (
    <dialog
      ref={ref}
      role={role}
      aria-labelledby={labelledBy}
      aria-describedby={describedBy}
      onClose={onClose}
      // A click on the backdrop targets the <dialog> itself (it has no padding), so close on that.
      onClick={(e) => {
        if (e.target === ref.current) onClose();
      }}
      className={cn(placements[placement], placement === 'left' ? 'dialog-drawer' : 'dialog-panel')}
    >
      {children}
    </dialog>
  );
}
