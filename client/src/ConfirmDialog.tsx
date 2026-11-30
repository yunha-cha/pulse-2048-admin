import { useEffect, useId, useRef, type ReactNode } from 'react';

interface ConfirmDialogProps {
  open: boolean;
  title: string;
  children: ReactNode;
  confirmLabel: string;
  cancelLabel?: string;
  busy?: boolean;
  error?: string;
  onConfirm: () => void;
  onCancel: () => void;
}

export function ConfirmDialog({
  open, title, children, confirmLabel, cancelLabel = '취소', busy = false, error, onConfirm, onCancel,
}: ConfirmDialogProps) {
  const dialog = useRef<HTMLDialogElement>(null);
  const cancel = useRef<HTMLButtonElement>(null);
  const titleId = useId();
  const descriptionId = useId();

  useEffect(() => {
    const element = dialog.current;
    if (!element) return;
    if (open && !element.open) {
      element.showModal();
      cancel.current?.focus();
    } else if (!open && element.open) {
      element.close();
    }
  }, [open]);

  return <dialog ref={dialog} className="confirm-dialog" aria-labelledby={titleId} aria-describedby={descriptionId}
    onCancel={event => {
      event.preventDefault();
      if (!busy) onCancel();
    }}>
    <div className="confirm-dialog-content">
      <h2 id={titleId}>{title}</h2>
      <div id={descriptionId}>{children}</div>
      {error && <p className="confirm-dialog-error" role="alert">{error}</p>}
    </div>
    <footer className="confirm-dialog-actions">
      <button ref={cancel} type="button" disabled={busy} onClick={onCancel}>{cancelLabel}</button>
      <button className="primary" type="button" disabled={busy} onClick={onConfirm}>{busy ? '처리 중' : confirmLabel}</button>
    </footer>
  </dialog>;
}
